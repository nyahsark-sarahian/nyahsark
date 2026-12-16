import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {createFamilyInvitation, createFamilySpace} from '../src/family-invitation-service.js';
import {createArtisanAssignment} from '../src/artisan-assignment-service.js';
import {createVaultProject} from '../src/vault-project-service.js';
import {
  reserveMtoCapacity,
  setMembershipStockPolicy,
  upsertMtoCapacitySlot,
  upsertMtoMaterialPool
} from '../src/storefront-stock-mto-service.js';
import {
  requestCatholicReturnReview,
  seedCatholicCustomerOrder
} from '../src/storefront-customer-order-service.js';
import {createArtisanArtifact} from '../src/artisan-catalog-bridge-service.js';
import {
  buildCheckoutContext,
  upsertCheckoutShippingOption,
  upsertCheckoutTaxProfile
} from '../src/storefront-checkout-context-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const ORIGIN = 'https://nyahsark.com';
const BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const SESSION_PEPPER = 'local-member-session-pepper-32chars!!';

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const item of statements) out.push(await item.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

async function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return {
    sqlite,
    env: {
      DB,
      STOREFRONT_ORIGIN: ORIGIN,
      MEMBER_BOOTSTRAP_SECRET: BOOTSTRAP,
      MEMBER_SESSION_PEPPER: SESSION_PEPPER,
      MEMBER_ARGON2_MEMORY: '8192',
      MEMBER_ARGON2_PASSES: '1'
    }
  };
}

async function call(env, path, {method = 'GET', body, token, bootstrap, headers = {}, origin = true} = {}) {
  const requestHeaders = {...(origin ? {Origin: ORIGIN} : {}), ...headers};
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (token) requestHeaders.Authorization = `Bearer ${token}`;
  if (bootstrap) requestHeaders['X-Nyahsark-Bootstrap'] = bootstrap;
  const request = new Request(ORIGIN + path, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const response = await handleMemberAppRequest(request, env, new URL(request.url));
  let payload = null;
  try { payload = await response.json(); } catch { payload = null; }
  return {response, payload};
}

async function readyOwner(env) {
  await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'journey-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'journey-http-login-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'journey-http-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  return login.payload.token;
}

async function readyMember(env, ownerToken, {handle, role, prefix}) {
  await call(env, '/api/app/members', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: `${prefix}-create-0001`, handle, password: 'TemporaryPass-12', role}
  });
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: `${prefix}-login-0001`, handle, password: 'TemporaryPass-12'}
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: `${prefix}-pw-00000001`,
      current_password: 'TemporaryPass-12',
      next_password: `${role}-Passphrase-12`
    }
  });
  const ready = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: `${prefix}-login-0002`, handle, password: `${role}-Passphrase-12`}
  });
  const session = await call(env, '/api/app/session', {token: ready.payload.token});
  return {token: ready.payload.token, subject: session.payload.handle ? undefined : undefined, roles: session.payload.roles};
}

function seedPublishedCatholic(sqlite, suffix = 'http') {
  const artworkId = `http-art-${suffix}`;
  const membershipId = `http-mem-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, `hart-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,content_version,content_hash,published_at
  ) VALUES(?,?,?,?,?,'','PUBLISHED',1,'en','ltr',1,?,unixepoch())`).run(
    membershipId,
    artworkId,
    '00000000-0000-5100-8000-000000000001',
    `http-${suffix}`,
    'HTTP print',
    'd'.repeat(64)
  );
  return membershipId;
}

test('persona APIs fail closed, ignore browser roles, and keep Hebrew checkout unavailable', async () => {
  const {env, sqlite} = await fixture();
  assert.equal((await call(env, '/api/app/cart')).response.status, 401);
  assert.equal((await call(env, '/api/app/cart', {
    headers: {'X-Nyahsark-Role': 'OWNER_SUPERADMIN'}
  })).response.status, 401);
  const ownerToken = await readyOwner(env);
  const buyer = await readyMember(env, ownerToken, {handle: 'http-buyer', role: 'BUYER', prefix: 'http-buyer'});
  const cart = await call(env, '/api/app/cart', {token: buyer.token});
  assert.equal(cart.response.status, 200);
  assert.equal(cart.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(cart.payload.state, 'empty');
  assert.equal(cart.payload.capability, undefined);
  const hebrew = await call(env, '/api/app/checkout', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-hebrew-checkout-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(hebrew.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  const checkout = await call(env, '/api/app/checkout', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-sandbox-checkout-01'}
  });
  assert.equal(checkout.response.status, 201);
  assert.equal(checkout.payload.charged, false);
  assert.equal(checkout.payload.live_payment, false);
  assert.equal(checkout.payload.receipt, true);
  const checkoutDetail = await call(env, `/api/app/checkout?checkout_id=${checkout.payload.checkout_id}`, {
    token: buyer.token
  });
  assert.equal(checkoutDetail.response.status, 200);
  assert.equal(checkoutDetail.payload.hebrew_inventory, false);
  assert.equal(checkoutDetail.payload.receipt, true);
  assert.equal(typeof checkoutDetail.payload.recorded_at, 'number');
  assert.equal((await call(env, '/api/app/checkout', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/checkout?checkout_id=sbx-chk-missing-checkout-0001', {token: buyer.token})).response.status, 404);
  const missingItem = await call(env, '/api/app/catalog/item?membership_id=membership-missing-0001', {
    token: buyer.token
  });
  assert.equal(missingItem.response.status, 404);
  const maker = await readyMember(env, ownerToken, {handle: 'http-maker', role: 'MAKER', prefix: 'http-maker'});
  assert.equal((await call(env, '/api/app/cart', {token: maker.token})).response.status, 403);
  const market = await call(env, '/api/app/marketplace', {token: buyer.token});
  assert.equal(market.response.status, 200);
  assert.equal(market.payload.mode, 'TEST');
  assert.equal(market.payload.hebrew_invented, false);
  assert.equal(market.payload.can_write, true);
  assert.equal(market.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/session/auth-readiness?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/session/auth-readiness', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/session/auth-readiness?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/session/auth-readiness?photo=1', {token: ownerToken})).response.status, 404);
  const authReadiness = await call(env, '/api/app/session/auth-readiness', {token: ownerToken});
  assert.equal(authReadiness.response.status, 200);
  assert.equal(authReadiness.payload.configured, false);
  assert.equal(authReadiness.payload.state, 'disabled');
  assert.equal(authReadiness.payload.reason, 'MEMBER_AUTH_NOT_CONFIGURED');
  assert.equal(authReadiness.payload.issuer_revealed, false);
  assert.equal(authReadiness.payload.payment_executed, false);
  assert.equal(authReadiness.payload.catalog_published, false);
  assert.equal(authReadiness.payload.theology_decided, false);
  assert.equal(JSON.stringify(authReadiness.payload).includes('"issuer"'), false);
  assert.equal(JSON.stringify(authReadiness.payload).includes('supabase'), false);
  const ownerMarket = await call(env, '/api/app/marketplace', {token: ownerToken});
  assert.equal(ownerMarket.payload.can_write, true);
  const catalog = await call(env, '/api/app/catalog', {token: buyer.token});
  assert.equal(catalog.response.status, 200);
  assert.equal(catalog.payload.hebrew_inventory, false);
  const missingLine = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cart-add-missing1', membership_id: 'membership-missing-0001'}
  });
  assert.equal(missingLine.response.status, 404);
  const membershipId = seedPublishedCatholic(sqlite);
  const added = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cart-add-line-0001', membership_id: membershipId}
  });
  assert.equal(added.response.status, 201);
  assert.equal(added.payload.title, 'HTTP print');
  const addedLine = await call(env, `/api/app/cart/lines?line_id=${added.payload.line_id}`, {token: buyer.token});
  assert.equal(addedLine.response.status, 200);
  assert.equal(addedLine.payload.quantity, 1);
  const catalogItem = await call(env, `/api/app/catalog/item?membership_id=${membershipId}`, {token: buyer.token});
  assert.equal(catalogItem.response.status, 200);
  assert.equal(catalogItem.payload.hebrew_inventory, false);
  const quantity = await call(env, '/api/app/cart/lines/quantity', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cart-qty-line-0001', line_id: added.payload.line_id, quantity: 2}
  });
  assert.equal(quantity.response.status, 200);
  assert.equal(quantity.payload.quantity, 2);
  const lineDetail = await call(env, `/api/app/cart/lines?line_id=${added.payload.line_id}`, {
    token: buyer.token
  });
  assert.equal(lineDetail.response.status, 200);
  assert.equal(lineDetail.payload.quantity, 2);
  assert.equal(lineDetail.payload.hebrew_inventory, false);
  const decreased = await call(env, '/api/app/cart/lines/quantity', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cart-qty-line-0002', line_id: added.payload.line_id, quantity: 1}
  });
  assert.equal(decreased.response.status, 200);
  assert.equal(decreased.payload.quantity, 1);
  const hebrewLine = await call(
    env,
    `/api/app/cart/lines?line_id=${added.payload.line_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  );
  assert.equal(hebrewLine.response.status, 403);
  assert.equal(hebrewLine.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  assert.equal((await call(env, '/api/app/cart/lines', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/cart/lines?line_id=sbx-line-missing-line-0000001', {token: buyer.token})).response.status, 404);
  const hebrewCart = await call(env, '/api/app/cart?storefront_key=HEBREW_JEWISH', {token: buyer.token});
  assert.equal(hebrewCart.response.status, 403);
  assert.equal(hebrewCart.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  const hebrewCatalog = await call(env, '/api/app/catalog?storefront_key=HEBREW_JEWISH', {token: buyer.token});
  assert.equal(hebrewCatalog.response.status, 403);
  const quoteGet = await call(env, '/api/app/cart/quote', {token: buyer.token});
  assert.equal(quoteGet.response.status, 200);
  assert.equal(quoteGet.payload.charged, false);
  const hebrewQuote = await call(env, '/api/app/cart/quote?storefront_key=HEBREW_JEWISH', {token: buyer.token});
  assert.equal(hebrewQuote.response.status, 403);
  const filledCart = await call(env, '/api/app/cart', {token: buyer.token});
  assert.equal(filledCart.payload.state, 'ready');
  const filledCheckout = await call(env, '/api/app/checkout', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-sandbox-checkout-02'}
  });
  assert.equal(filledCheckout.response.status, 201);
  assert.equal(filledCheckout.payload.checkout_ready, true);
  assert.equal(filledCheckout.payload.lines[0].title, 'HTTP print');
  const filledReceipt = await call(
    env,
    `/api/app/checkout?checkout_id=${filledCheckout.payload.checkout_id}`,
    {token: buyer.token}
  );
  assert.equal(filledReceipt.response.status, 200);
  assert.equal(filledReceipt.payload.charged, false);
  const historyReady = await call(env, '/api/app/checkouts', {token: buyer.token});
  assert.equal(historyReady.payload.items[0].checkout_ready, true);
  const removed = await call(env, '/api/app/cart/lines/remove', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cart-rm-line-00001', line_id: added.payload.line_id}
  });
  assert.equal(removed.response.status, 200);
  assert.equal(removed.payload.removed, true);
  const quote = await call(env, '/api/app/cart/quote', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-sandbox-quote-00001'}
  });
  assert.equal(quote.response.status, 200);
  assert.equal(quote.payload.charged, false);
  const history = await call(env, '/api/app/checkouts', {token: buyer.token});
  assert.equal(history.response.status, 200);
  assert.equal(history.payload.items[0].live_payment, false);
  const listed = await call(env, '/api/app/marketplace/listings', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-market-buyer-0001', title: 'Catholic test print'}
  });
  assert.equal(listed.response.status, 201);
  assert.equal(listed.payload.status, 'TEST_ONLY');
  assert.equal(listed.payload.payments_enabled, false);
  assert.equal(listed.payload.live, false);
  assert.equal(listed.payload.hebrew_invented, false);
  const hebrewWrite = await call(env, '/api/app/marketplace/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-market-buyer-hebr1',
      title: 'Catholic test print',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrewWrite.response.status, 403);
  assert.equal(hebrewWrite.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  const makerWrite = await call(env, '/api/app/marketplace/listings', {
    method: 'POST',
    token: maker.token,
    body: {request_id: 'http-market-maker-0001', title: 'Catholic test print'}
  });
  assert.equal(makerWrite.response.status, 403);
  const listedAfterWrite = await call(
    env,
    `/api/app/marketplace/listing?listing_id=${listed.payload.listing_id}`,
    {token: buyer.token}
  );
  assert.equal(listedAfterWrite.response.status, 200);
  assert.equal(listedAfterWrite.payload.status, 'TEST_ONLY');
  const ownerListed = await call(env, '/api/app/marketplace/listings', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-market-owner-0001', title: 'Catholic owner print'}
  });
  assert.equal(ownerListed.response.status, 201);
  const ownerList = await call(env, '/api/app/marketplace', {token: ownerToken});
  assert.equal(ownerList.payload.items[0].status, 'TEST_ONLY');
  const detail = await call(env, `/api/app/marketplace/listing?listing_id=${listed.payload.listing_id}`, {
    token: buyer.token
  });
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.payments_enabled, false);
  assert.equal(detail.payload.hebrew_invented, false);
  const hebrewListing = await call(
    env,
    `/api/app/marketplace/listing?listing_id=${listed.payload.listing_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  );
  assert.equal(hebrewListing.response.status, 403);
  assert.equal(hebrewListing.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  assert.equal((await call(env, '/api/app/marketplace/listing', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/marketplace/listing?listing_id=mkt-test-missing-listing-0001', {token: buyer.token})).response.status, 404);
  const interest = await call(env, '/api/app/marketplace/interest', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-market-int-00001', listing_id: listed.payload.listing_id}
  });
  assert.equal(interest.response.status, 201);
  assert.equal(interest.payload.payments_enabled, false);
  const duplicateInterest = await call(env, '/api/app/marketplace/interest', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-market-int-dup-01', listing_id: listed.payload.listing_id}
  });
  assert.equal(duplicateInterest.response.status, 409);
  const interestDetail = await call(env, `/api/app/marketplace/interest?interest_id=${interest.payload.interest_id}`, {
    token: buyer.token
  });
  assert.equal(interestDetail.response.status, 200);
  assert.equal(interestDetail.payload.hebrew_invented, false);
  const hebrewInterest = await call(
    env,
    `/api/app/marketplace/interest?interest_id=${interest.payload.interest_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  );
  assert.equal(hebrewInterest.response.status, 403);
  assert.equal(hebrewInterest.payload.details.code, 'STOREFRONT_COMMERCE_UNAVAILABLE');
  const listings = await call(env, '/api/app/marketplace/listings', {token: buyer.token});
  assert.equal(listings.response.status, 200);
  assert.equal(listings.payload.items[0].status, 'TEST_ONLY');
  const hebrewListings = await call(env, '/api/app/marketplace/listings?storefront_key=HEBREW_JEWISH', {token: buyer.token});
  assert.equal(hebrewListings.response.status, 403);
  const hebrewMarket = await call(env, '/api/app/marketplace?storefront_key=HEBREW_JEWISH', {token: buyer.token});
  assert.equal(hebrewMarket.response.status, 403);
  assert.equal((await call(env, '/api/app/marketplace/interest?interest_id=mkt-int-missing-interest-0001', {token: buyer.token})).response.status, 404);
  const switched = await call(env, '/api/app/cart/switch', {token: buyer.token});
  assert.equal(switched.response.status, 200);
  assert.equal(switched.payload.merge_performed, false);
  assert.equal(switched.payload.discard_performed, false);
  assert.equal((await call(env, '/api/app/cart/switch', {token: maker.token})).response.status, 403);
  const emptyControls = await call(env, '/api/app/cart/controls', {token: buyer.token});
  assert.equal(emptyControls.response.status, 200);
  assert.equal(emptyControls.payload.merge_performed, false);
  assert.equal(emptyControls.payload.hebrew_goods_invented, false);
  const hebrewSeed = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-seed-hebrew',
      sku_code: 'ROSARY-HTTP-001',
      on_hand_units: 1,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrewSeed.response.status, 403);
  const seeded = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-seed-0001', sku_code: 'ROSARY-HTTP-001', on_hand_units: 1}
  });
  assert.equal(seeded.response.status, 201);
  assert.equal(seeded.payload.available_units, 1);
  assert.equal(seeded.payload.live_payment_executed, false);
  const reserved = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-rsv-0001', sku_id: seeded.payload.sku_id, quantity: 1}
  });
  assert.equal(reserved.response.status, 201);
  assert.equal(reserved.payload.available_units, 0);
  const oversell = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-rsv-oversell', sku_id: seeded.payload.sku_id, quantity: 1}
  });
  assert.equal(oversell.response.status, 409);
  const quoted = await call(env, '/api/app/cart/controls/quote', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-quote-0001',
      sku_id: seeded.payload.sku_id,
      configuration_label: 'Unframed 8x10',
      merchandise_cents: 10000
    }
  });
  assert.equal(quoted.response.status, 201);
  assert.equal(quoted.payload.total_cents, 12300);
  const timeout = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-event-timeout',
      reservation_id: reserved.payload.reservation_id,
      kind: 'TIMEOUT',
      provider_event_key: 'http-prov-timeout-0001'
    }
  });
  assert.equal(timeout.response.status, 201);
  assert.equal(timeout.payload.live_payment_executed, false);
  const cancelled = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-cancel-0001',
      reservation_id: reserved.payload.reservation_id,
      kind: 'CANCELLATION',
      provider_event_key: 'http-prov-cancel-0001'
    }
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.reservation_status, 'RELEASED');
  const outOfOrder = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-event-ooo',
      reservation_id: reserved.payload.reservation_id,
      kind: 'COMMIT',
      provider_event_key: 'http-prov-commit-late-01'
    }
  });
  assert.equal(outOfOrder.response.status, 409);
  const reservedAgain = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-rsv-0002', sku_id: seeded.payload.sku_id, quantity: 1}
  });
  assert.equal(reservedAgain.response.status, 201);
  const failedShip = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cctrl-fail-ship',
      reservation_id: reservedAgain.payload.reservation_id,
      kind: 'FAILED_SHIPMENT',
      provider_event_key: 'http-prov-fail-ship-0001'
    }
  });
  assert.equal(failedShip.response.status, 201);
  assert.equal(failedShip.payload.tracking_invented, false);
  const catholicRecon = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-recon-cath', storefront_key: 'CATHOLIC_CHRISTIAN'}
  });
  assert.equal(catholicRecon.response.status, 201);
  assert.equal(catholicRecon.payload.status, 'BALANCED');
  const hebrewRecon = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-cctrl-recon-hebr', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrewRecon.response.status, 201);
  assert.equal(hebrewRecon.payload.sku_count, 0);
  assert.equal(hebrewRecon.payload.hebrew_goods_invented, false);
  const controlItem = await call(
    env,
    `/api/app/cart/controls/item?control_id=${seeded.payload.sku_id}`,
    {token: buyer.token}
  );
  assert.equal(controlItem.response.status, 200);
  assert.equal((await call(env, '/api/app/cart/controls/item?control_id=cstock-missing-control-0001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/cart/controls', {token: maker.token})).response.status, 403);
  const emptyEngraving = await call(env, '/api/app/orders/engraving', {token: buyer.token});
  assert.equal(emptyEngraving.response.status, 200);
  assert.equal(emptyEngraving.payload.state, 'empty');
  assert.equal(emptyEngraving.payload.payment_executed, false);
  assert.equal(emptyEngraving.payload.order_placed, false);
  assert.equal((await call(env, '/api/app/orders/engraving?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/engraving', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-engrave-buyer',
      profile_code: 'rosary-cross',
      label: 'Buyer cannot save',
      max_chars: 12,
      allowed_charset: 'LATIN_BASIC'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/engraving', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-engrave-maker',
      profile_code: 'rosary-cross',
      label: 'Maker cannot read',
      max_chars: 12,
      allowed_charset: 'LATIN_BASIC'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/engraving', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-pay',
      profile_code: 'rosary-cross',
      label: 'Would take payment',
      max_chars: 12,
      allowed_charset: 'LATIN_BASIC',
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-hebr',
      profile_code: 'rosary-cross',
      label: 'Would invent Hebrew goods',
      max_chars: 12,
      allowed_charset: 'LATIN_BASIC',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedEngraving = await call(env, '/api/app/orders/engraving', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-0001',
      profile_code: 'rosary-cross',
      label: 'Rosary cross inscription',
      max_chars: 12,
      allowed_charset: 'LATIN_BASIC'
    }
  });
  assert.equal(savedEngraving.response.status, 201);
  assert.equal(savedEngraving.payload.payment_executed, false);
  assert.equal(savedEngraving.payload.order_placed, false);
  assert.equal((await call(env, '/api/app/orders/engraving?request_id=http-engrave-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/engraving?request_id=http-engrave-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/engraving?request_id=http-engrave-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving?request_id=http-engrave-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readEngraving = await call(env, '/api/app/orders/engraving?request_id=http-engrave-0001', {token: ownerToken});
  assert.equal(readEngraving.response.status, 200);
  assert.equal(readEngraving.payload.found, true);
  assert.equal(readEngraving.payload.profile_code, 'rosary-cross');
  assert.equal(readEngraving.payload.max_chars, 12);
  assert.equal(readEngraving.payload.allowed_charset, 'LATIN_BASIC');
  assert.equal(readEngraving.payload.enabled, true);
  assert.equal(readEngraving.payload.faith_scope, 'CATHOLIC');
  assert.equal(readEngraving.payload.order_placed, false);
  assert.equal(readEngraving.payload.payment_executed, false);
  assert.equal(readEngraving.payload.theology_decided, false);
  assert.equal(JSON.stringify(readEngraving.payload).includes('Rosary cross'), false);
  assert.equal(JSON.stringify(readEngraving.payload).includes('label'), false);
  assert.equal(JSON.stringify(readEngraving.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(readEngraving.payload).includes('profile_id'), false);
  const listedEngraving = await call(env, '/api/app/orders/engraving', {token: buyer.token});
  assert.equal(listedEngraving.payload.items[0].profile_code, 'rosary-cross');
  const engravingDetail = await call(env, '/api/app/orders/engraving/profile?profile_code=rosary-cross', {token: buyer.token});
  assert.equal(engravingDetail.response.status, 200);
  assert.equal(engravingDetail.payload.max_chars, 12);
  const acceptedEngraving = await call(env, '/api/app/orders/engraving/preview', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-engrave-text-1',
      profile_code: 'rosary-cross',
      text: 'Ave Maria'
    }
  });
  assert.equal(acceptedEngraving.response.status, 201);
  assert.equal(acceptedEngraving.payload.status, 'ACCEPTED');
  assert.equal(acceptedEngraving.payload.order_placed, false);
  assert.equal('text' in acceptedEngraving.payload, false);
  assert.equal((await call(env, '/api/app/orders/engraving/preview', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-engrave-text-2',
      profile_code: 'rosary-cross',
      text: 'This inscription is too long'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/engraving/validate?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-q', profile_code: 'rosary-cross', text: 'Ave Maria'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-engrave-valid-b', profile_code: 'rosary-cross', text: 'Ave Maria'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', profile_code: 'rosary-cross', text: 'Ave Maria'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-miss', profile_code: 'missing-profile', text: 'Ave Maria'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-valid-hebr',
      profile_code: 'rosary-cross',
      text: 'Ave Maria',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-valid-pay',
      profile_code: 'rosary-cross',
      text: 'Ave Maria',
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-valid-mail',
      profile_code: 'rosary-cross',
      text: 'Ave Maria',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-engrave-valid-photo',
      profile_code: 'rosary-cross',
      text: 'Ave Maria',
      photo: 'cross.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-long', profile_code: 'rosary-cross', text: 'This inscription is too long'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-set', profile_code: 'rosary-cross', text: 'שלום'}
  })).response.status, 409);
  const recordedEngraving = await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-1', profile_code: 'rosary-cross', text: 'Ave Maria'}
  });
  assert.equal(recordedEngraving.response.status, 201);
  assert.equal(recordedEngraving.payload.status, 'ACCEPTED');
  assert.equal(recordedEngraving.payload.character_count, 9);
  assert.equal(recordedEngraving.payload.payment_executed, false);
  assert.equal(recordedEngraving.payload.order_placed, false);
  assert.equal(recordedEngraving.payload.catalog_published, false);
  assert.equal('text' in recordedEngraving.payload, false);
  assert.equal(JSON.stringify(recordedEngraving.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(recordedEngraving.payload).includes('Ave Maria'), false);
  const replayedEngraving = await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-1', profile_code: 'rosary-cross', text: 'Ave Maria'}
  });
  assert.equal(replayedEngraving.response.status, 200);
  assert.equal(replayedEngraving.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/engraving/validate', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-engrave-valid-1', profile_code: 'rosary-cross', text: 'Amen'}
  })).response.status, 409);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run('http-art-escal', 'hart-escal');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'Escalation print','{}',?,'test')`).run('http-rev-escal1', 'http-art-escal', 'e'.repeat(64));
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1','review','manual','[]','[]','[]','test')`).run(
    'http-assess-escal1', 'http-art-escal', 'http-rev-escal1'
  );
  const escalationNote = 'Please clarify the listing facts.';
  assert.equal((await call(env, '/api/app/orders/review-escalations?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/review-escalations?assessment_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations?assessment_id=http-assess-missing1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations?assessment_id=http-assess-escal1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/review-escalations?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-query-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-escal-buyer-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'short',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-miss-1',
      assessment_id: 'http-assess-missing1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-hebr-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-pay-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-mail-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote,
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-photo-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote,
      photo: 'listing.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-stage-1',
      assessment_id: 'http-assess-escal1',
      stage: 'local_priest',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-clear-1',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'cleared',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 400);
  const recordedEscalation = await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-0001',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  });
  assert.equal(recordedEscalation.response.status, 201);
  assert.equal(recordedEscalation.payload.stage, 'seller_clarification');
  assert.equal(recordedEscalation.payload.outcome, 'requested');
  assert.equal(recordedEscalation.payload.catalog_published, false);
  assert.equal(recordedEscalation.payload.payment_executed, false);
  assert.equal(recordedEscalation.payload.faith_inferred, false);
  assert.equal('note' in recordedEscalation.payload, false);
  assert.equal(JSON.stringify(recordedEscalation.payload).includes(escalationNote), false);
  const replayedEscalation = await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-0001',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'requested',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  });
  assert.equal(replayedEscalation.response.status, 200);
  assert.equal(replayedEscalation.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/review-escalations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-escal-0001',
      assessment_id: 'http-assess-escal1',
      stage: 'seller_clarification',
      outcome: 'escalated',
      reviewer_role: 'Owner',
      note: escalationNote
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/review-escalations?request_id=http-escal-0001&assessment_id=http-assess-escal1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations?request_id=http-escal-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/review-escalations?request_id=http-escal-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/review-escalations?request_id=http-escal-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readEscalation = await call(env, '/api/app/orders/review-escalations?request_id=http-escal-0001', {token: ownerToken});
  assert.equal(readEscalation.response.status, 200);
  assert.equal(readEscalation.payload.found, true);
  assert.equal(readEscalation.payload.stage, 'seller_clarification');
  assert.equal(readEscalation.payload.outcome, 'requested');
  assert.equal(readEscalation.payload.catalog_published, false);
  assert.equal(readEscalation.payload.payment_executed, false);
  assert.equal(readEscalation.payload.live_email_sent, false);
  assert.equal(readEscalation.payload.theology_decided, false);
  assert.equal(JSON.stringify(readEscalation.payload).includes(escalationNote), false);
  assert.equal(JSON.stringify(readEscalation.payload).includes('http-assess-escal1'), false);
  assert.equal(JSON.stringify(readEscalation.payload).includes('assessment_id'), false);
  assert.equal(JSON.stringify(readEscalation.payload).includes('escalation_id'), false);
  assert.equal(JSON.stringify(readEscalation.payload).includes('note'), false);
  assert.equal(JSON.stringify(readEscalation.payload).includes('Owner'), false);
  const escalationList = await call(env, '/api/app/orders/review-escalations?assessment_id=http-assess-escal1', {token: ownerToken});
  assert.equal(escalationList.response.status, 200);
  assert.equal(escalationList.payload.state, 'ready');
  assert.equal(escalationList.payload.items.length, 1);
  assert.equal(escalationList.payload.items[0].stage, 'seller_clarification');
  assert.equal(escalationList.payload.catalog_published, false);
  assert.equal(JSON.stringify(escalationList.payload).includes(escalationNote), false);
  const openAssessment = await call(env, '/api/app/orders/assessments?revision_id=http-rev-escal1', {token: ownerToken});
  assert.equal(openAssessment.response.status, 200);
  assert.equal(openAssessment.payload.decision, 'review');
  assert.equal(openAssessment.payload.effective_decision, 'review');
  assert.equal(openAssessment.payload.catalog_published, false);
  assert.equal((await call(env, '/api/app/orders/assessments?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments?revision_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments?revision_id=http-rev-missing1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments?revision_id=http-rev-escal1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  const reviewNote = 'Need the listing facts before any decision.';
  assert.equal((await call(env, '/api/app/orders/assessments/review?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-q',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-assess-review-b',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'short',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-miss',
      assessment_id: 'http-assess-missing1',
      decision: 'request_information',
      note: reviewNote
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-hebr',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-pay',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-mail',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote,
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-photo',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote,
      photo: 'listing.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-ok',
      assessment_id: 'http-assess-escal1',
      decision: 'approve',
      note: reviewNote
    }
  })).response.status, 409);
  const recordedReview = await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-1',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote
    }
  });
  assert.equal(recordedReview.response.status, 201);
  assert.equal(recordedReview.payload.effective_decision, 'request_information');
  assert.equal(recordedReview.payload.decision, 'review');
  assert.equal(recordedReview.payload.catalog_published, false);
  assert.equal(recordedReview.payload.faith_inferred, false);
  assert.equal('note' in recordedReview.payload, false);
  assert.equal(JSON.stringify(recordedReview.payload).includes(reviewNote), false);
  assert.equal(JSON.stringify(recordedReview.payload).includes('disclosure_hash'), false);
  const replayedReview = await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-1',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: reviewNote
    }
  });
  assert.equal(replayedReview.response.status, 200);
  assert.equal(replayedReview.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-assess-review-1',
      assessment_id: 'http-assess-escal1',
      decision: 'request_information',
      note: 'A different note would change the request.'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/assessments/review?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments/review', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review?request_id=http-assess-review-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/review?request_id=http-assess-review-1&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/review?request_id=http-assess-review-1&photo=1', {token: ownerToken})).response.status, 400);
  const readReview = await call(env, '/api/app/orders/assessments/review?request_id=http-assess-review-1', {token: ownerToken});
  assert.equal(readReview.response.status, 200);
  assert.equal(readReview.payload.found, true);
  assert.equal(readReview.payload.decision, 'review');
  assert.equal(readReview.payload.effective_decision, 'request_information');
  assert.equal(readReview.payload.catalog_published, false);
  assert.equal(readReview.payload.payment_executed, false);
  assert.equal(readReview.payload.live_email_sent, false);
  assert.equal(readReview.payload.theology_decided, false);
  assert.equal(JSON.stringify(readReview.payload).includes(reviewNote), false);
  assert.equal(JSON.stringify(readReview.payload).includes('http-assess-escal1'), false);
  assert.equal(JSON.stringify(readReview.payload).includes('assessment_id'), false);
  assert.equal(JSON.stringify(readReview.payload).includes('revision_id'), false);
  assert.equal(JSON.stringify(readReview.payload).includes('note'), false);
  const reviewedAssessment = await call(env, '/api/app/orders/assessments?revision_id=http-rev-escal1', {token: ownerToken});
  assert.equal(reviewedAssessment.response.status, 200);
  assert.equal(reviewedAssessment.payload.effective_decision, 'request_information');
  assert.equal(reviewedAssessment.payload.catalog_published, false);
  assert.equal(JSON.stringify(reviewedAssessment.payload).includes(reviewNote), false);
  assert.equal((await call(env, '/api/app/orders/assessments/active?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/active', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-missing1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-escal1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-escal1&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-escal1&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-escal1&photo=1', {token: ownerToken})).response.status, 400);
  const activeAssessment = await call(env, '/api/app/orders/assessments/active?revision_id=http-rev-escal1', {token: ownerToken});
  assert.equal(activeAssessment.response.status, 200);
  assert.equal(activeAssessment.payload.assessment_id, 'http-assess-escal1');
  assert.equal(activeAssessment.payload.decision, 'review');
  assert.equal(activeAssessment.payload.effective_decision, 'request_information');
  assert.equal(activeAssessment.payload.active_policy, true);
  assert.equal(activeAssessment.payload.catalog_published, false);
  assert.equal(activeAssessment.payload.theology_decided, false);
  assert.equal('disclosure_hash' in activeAssessment.payload, false);
  assert.equal('messages' in activeAssessment.payload, false);
  assert.equal('citations' in activeAssessment.payload, false);
  assert.equal(JSON.stringify(activeAssessment.payload).includes(reviewNote), false);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
  ) VALUES(?,?,2,'No disclosure','{}',?,'test')`).run('http-rev-nodisc1', 'http-art-escal', 'f'.repeat(64));
  sqlite.prepare(`INSERT INTO catalog_revision_disclosures(
    revision_id,object_kind,blessed_or_dedicated,purported_relic,relic_class_claim,
    contains_human_material,provenance_known,ecclesiastical_owner,authenticity_document,
    spiritual_benefit_priced,seller_attested,actor
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    'http-rev-escal1', 'ordinary_devotional', 'no', 'no', 'first-class claim',
    'no', 'yes', 'no', 'no', 'no', 0, 'test'
  );
  assert.equal((await call(env, '/api/app/orders/disclosures?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/disclosures', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=http-rev-missing2', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=http-rev-nodisc1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=http-rev-escal1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=http-rev-escal1&photo=1', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/disclosures?revision_id=http-rev-escal1&payment_executed=true', {token: ownerToken})).response.status, 400);
  const disclosure = await call(env, '/api/app/orders/disclosures?revision_id=http-rev-escal1', {token: ownerToken});
  assert.equal(disclosure.response.status, 200);
  assert.equal(disclosure.payload.object_kind, 'ordinary_devotional');
  assert.equal(disclosure.payload.purported_relic, 'no');
  assert.equal(disclosure.payload.seller_attested, false);
  assert.equal(disclosure.payload.catalog_published, false);
  assert.equal(disclosure.payload.faith_inferred, false);
  assert.equal(disclosure.payload.theology_decided, false);
  assert.equal('relic_class_claim' in disclosure.payload, false);
  assert.equal(JSON.stringify(disclosure.payload).includes('first-class claim'), false);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run('http-art-arch1', 'hart-arch1');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'Archive draft',?,?,'test')`).run(
    'http-rev-arch1',
    'http-art-arch1',
    '{"title":"Archive draft","offered_for_sale":false}',
    'a'.repeat(64)
  );
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,working_version)
    VALUES(?,?,1)`).run('http-art-arch1', 'http-rev-arch1');
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id) VALUES(?)').run('http-art-arch1');
  const openDraft = await call(env, '/api/app/orders/archive?artwork_id=http-art-arch1', {token: ownerToken});
  assert.equal(openDraft.response.status, 200);
  assert.equal(openDraft.payload.state, 'draft');
  assert.equal(openDraft.payload.catalog_published, false);
  assert.equal('draft' in openDraft.payload, false);
  assert.equal((await call(env, '/api/app/orders/archive?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive?artwork_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive?artwork_id=http-art-missing1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive?artwork_id=http-art-arch1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-query-1', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-archive-buyer-1', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-miss-1', artwork_id: 'http-art-missing1', expected_version: 1}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-archive-hebr-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-archive-pay-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-archive-mail-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-archive-photo-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      photo: 'draft.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-stale-1', artwork_id: 'http-art-arch1', expected_version: 9}
  })).response.status, 409);
  const archivedDraft = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-0001', artwork_id: 'http-art-arch1', expected_version: 1}
  });
  assert.equal(archivedDraft.response.status, 201);
  assert.equal(archivedDraft.payload.state, 'archived');
  assert.equal(archivedDraft.payload.catalog_published, false);
  assert.equal(archivedDraft.payload.payment_executed, false);
  assert.equal(JSON.stringify(archivedDraft.payload).includes('content_hash'), false);
  const replayedArchive = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-0001', artwork_id: 'http-art-arch1', expected_version: 1}
  });
  assert.equal(replayedArchive.response.status, 200);
  assert.equal(replayedArchive.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-archive-0001', artwork_id: 'http-art-arch1', expected_version: 2}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/archive?request_id=http-archive-0001&artwork_id=http-art-arch1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive?request_id=http-archive-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive?request_id=http-archive-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive?request_id=http-archive-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readArchivedCommand = await call(env, '/api/app/orders/archive?request_id=http-archive-0001', {token: ownerToken});
  assert.equal(readArchivedCommand.response.status, 200);
  assert.equal(readArchivedCommand.payload.found, true);
  assert.equal(readArchivedCommand.payload.state, 'archived');
  assert.equal(readArchivedCommand.payload.catalog_published, false);
  assert.equal(readArchivedCommand.payload.payment_executed, false);
  assert.equal(readArchivedCommand.payload.live_email_sent, false);
  assert.equal(readArchivedCommand.payload.theology_decided, false);
  assert.equal(JSON.stringify(readArchivedCommand.payload).includes('http-art-arch1'), false);
  assert.equal(JSON.stringify(readArchivedCommand.payload).includes('artwork_id'), false);
  assert.equal(JSON.stringify(readArchivedCommand.payload).includes('request_hash'), false);
  const archivedRead = await call(env, '/api/app/orders/archive?artwork_id=http-art-arch1', {token: ownerToken});
  assert.equal(archivedRead.response.status, 200);
  assert.equal(archivedRead.payload.state, 'archived');
  assert.equal(archivedRead.payload.catalog_published, false);
  assert.equal((await call(env, '/api/app/orders/archive/restore?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-query-1', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-restore-buyer-1', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', artwork_id: 'http-art-arch1', expected_version: 1}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-miss-1', artwork_id: 'http-art-missing1', expected_version: 1}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-restore-hebr-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-restore-pay-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-restore-mail-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-restore-photo-1',
      artwork_id: 'http-art-arch1',
      expected_version: 1,
      photo: 'draft.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-stale-1', artwork_id: 'http-art-arch1', expected_version: 9}
  })).response.status, 409);
  const restoredDraft = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-0001', artwork_id: 'http-art-arch1', expected_version: 1}
  });
  assert.equal(restoredDraft.response.status, 201);
  assert.equal(restoredDraft.payload.state, 'draft');
  assert.equal(restoredDraft.payload.catalog_published, false);
  assert.equal(restoredDraft.payload.payment_executed, false);
  assert.equal(JSON.stringify(restoredDraft.payload).includes('content_hash'), false);
  const replayedRestore = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-0001', artwork_id: 'http-art-arch1', expected_version: 1}
  });
  assert.equal(replayedRestore.response.status, 200);
  assert.equal(replayedRestore.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-restore-0001', artwork_id: 'http-art-arch1', expected_version: 2}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/archive/restore?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/restore', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore?request_id=http-restore-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/restore?request_id=http-restore-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/restore?request_id=http-restore-0001&photo=1', {token: ownerToken})).response.status, 400);
  const restoredCommand = await call(env, '/api/app/orders/archive/restore?request_id=http-restore-0001', {token: ownerToken});
  assert.equal(restoredCommand.response.status, 200);
  assert.equal(restoredCommand.payload.found, true);
  assert.equal(restoredCommand.payload.state, 'draft');
  assert.equal(restoredCommand.payload.catalog_published, false);
  assert.equal(restoredCommand.payload.payment_executed, false);
  assert.equal(restoredCommand.payload.live_email_sent, false);
  assert.equal(restoredCommand.payload.theology_decided, false);
  assert.equal(JSON.stringify(restoredCommand.payload).includes('http-art-arch1'), false);
  assert.equal(JSON.stringify(restoredCommand.payload).includes('artwork_id'), false);
  assert.equal(JSON.stringify(restoredCommand.payload).includes('request_hash'), false);
  const restoredRead = await call(env, '/api/app/orders/archive?artwork_id=http-art-arch1', {token: ownerToken});
  assert.equal(restoredRead.response.status, 200);
  assert.equal(restoredRead.payload.state, 'draft');
  assert.equal(restoredRead.payload.catalog_published, false);
  assert.equal((await call(env, '/api/app/orders/archive/preview?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/preview', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=short', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-missing1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-arch1&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-arch1&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-arch1&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-arch1&photo=draft.jpg', {token: ownerToken})).response.status, 400);
  const readiness = await call(env, '/api/app/orders/archive/preview?artwork_id=http-art-arch1', {token: ownerToken});
  assert.equal(readiness.response.status, 200);
  assert.equal(readiness.payload.artwork_id, 'http-art-arch1');
  assert.equal(readiness.payload.state, 'draft');
  assert.equal(readiness.payload.can_publish, false);
  assert.equal(readiness.payload.catalog_published, false);
  assert.equal(readiness.payload.payment_executed, false);
  assert.equal(readiness.payload.theology_decided, false);
  assert.equal('preview' in readiness.payload, false);
  assert.equal('publish_errors' in readiness.payload, false);
  assert.equal(JSON.stringify(readiness.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(readiness.payload).includes('Archive draft'), false);
  assert.equal((await call(env, '/api/app/orders/archive/list?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/list', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=published', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft&photo=draft.jpg', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/list?status=draft&q=***', {token: ownerToken})).response.status, 400);
  const draftList = await call(env, '/api/app/orders/archive/list?status=draft&q=Archive%20draft', {token: ownerToken});
  assert.equal(draftList.response.status, 200);
  assert.equal(draftList.payload.status, 'draft');
  assert.equal(draftList.payload.catalog_published, false);
  assert.equal(draftList.payload.payment_executed, false);
  assert.equal(draftList.payload.theology_decided, false);
  assert.equal(draftList.payload.items.some((item) => item.artwork_id === 'http-art-arch1' && item.state === 'draft'), true);
  assert.equal(draftList.payload.items.every((item) => item.state === 'draft' && Object.keys(item).length === 2), true);
  assert.equal(JSON.stringify(draftList.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(draftList.payload).includes('Archive draft'), false);
  assert.equal(JSON.stringify(draftList.payload).includes('physical_stock'), false);
  const archivedList = await call(env, '/api/app/orders/archive/list?status=archived&q=Archive%20draft', {token: ownerToken});
  assert.equal(archivedList.response.status, 200);
  assert.equal(archivedList.payload.items.some((item) => item.artwork_id === 'http-art-arch1'), false);
  assert.equal(archivedList.payload.catalog_published, false);
  assert.equal((await call(env, '/api/app/orders/archive/draft?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-query-1', client_id: 'http-draft-0001', title: 'Chapel card'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-draft-buyer-1', client_id: 'http-draft-0001', title: 'Chapel card'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', client_id: 'http-draft-0001', title: 'Chapel card'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-short-1', client_id: 'short', title: 'Chapel card'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-blank-1', client_id: 'http-draft-0001', title: ' '}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-draft-hebr-1',
      client_id: 'http-draft-0001',
      title: 'Chapel card',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-draft-sale-1',
      client_id: 'http-draft-0001',
      title: 'Chapel card',
      offered_for_sale: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-draft-pay-1',
      client_id: 'http-draft-0001',
      title: 'Chapel card',
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-draft-photo-1',
      client_id: 'http-draft-0001',
      title: 'Chapel card',
      photo: 'card.jpg'
    }
  })).response.status, 400);
  const savedDraft = await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-0001', client_id: 'http-draft-0001', title: 'Chapel card'}
  });
  assert.equal(savedDraft.response.status, 201);
  assert.equal(savedDraft.payload.state, 'draft');
  assert.equal(savedDraft.payload.saved_version, 1);
  assert.equal(savedDraft.payload.catalog_published, false);
  assert.equal(savedDraft.payload.payment_executed, false);
  assert.equal(savedDraft.payload.theology_decided, false);
  assert.equal(JSON.stringify(savedDraft.payload).includes('Chapel card'), false);
  assert.equal(JSON.stringify(savedDraft.payload).includes('content_hash'), false);
  const replayedDraft = await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-0001', client_id: 'http-draft-0001', title: 'Chapel card'}
  });
  assert.equal(replayedDraft.response.status, 200);
  assert.equal(replayedDraft.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-0001', client_id: 'http-draft-0001', title: 'Other card'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/archive/draft?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/archive/draft', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft?request_id=http-draft-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/archive/draft?request_id=http-draft-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/archive/draft?request_id=http-draft-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readSavedDraft = await call(env, '/api/app/orders/archive/draft?request_id=http-draft-0001', {token: ownerToken});
  assert.equal(readSavedDraft.response.status, 200);
  assert.equal(readSavedDraft.payload.found, true);
  assert.equal(readSavedDraft.payload.state, 'draft');
  assert.equal(readSavedDraft.payload.saved_version, 1);
  assert.equal(readSavedDraft.payload.catalog_published, false);
  assert.equal(readSavedDraft.payload.payment_executed, false);
  assert.equal(readSavedDraft.payload.live_email_sent, false);
  assert.equal(readSavedDraft.payload.theology_decided, false);
  assert.equal(JSON.stringify(readSavedDraft.payload).includes('Chapel card'), false);
  assert.equal(JSON.stringify(readSavedDraft.payload).includes('artwork_id'), false);
  assert.equal(JSON.stringify(readSavedDraft.payload).includes('title'), false);
  assert.equal(JSON.stringify(readSavedDraft.payload).includes('request_hash'), false);
  const savedRead = await call(env, `/api/app/orders/archive?artwork_id=${savedDraft.payload.artwork_id}`, {token: ownerToken});
  assert.equal(savedRead.response.status, 200);
  assert.equal(savedRead.payload.state, 'draft');
  assert.equal(savedRead.payload.catalog_published, false);
  assert.equal((await call(env, '/api/app/orders/reconciliation?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/reconciliation', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/reconciliation?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/reconciliation?payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/reconciliation?live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/reconciliation?photo=1', {token: ownerToken})).response.status, 400);
  const localReadiness = await call(env, '/api/app/orders/reconciliation', {token: ownerToken});
  assert.equal(localReadiness.response.status, 200);
  assert.equal(typeof localReadiness.payload.commerce_origin_ready, 'boolean');
  assert.equal(typeof localReadiness.payload.seo_baseline_ready, 'boolean');
  assert.equal(typeof localReadiness.payload.sensitive_data_ready, 'boolean');
  assert.equal(localReadiness.payload.catalog_published, false);
  assert.equal(localReadiness.payload.payment_executed, false);
  assert.equal(localReadiness.payload.theology_decided, false);
  assert.equal(JSON.stringify(localReadiness.payload).includes('evidence_hash'), false);
  assert.equal(JSON.stringify(localReadiness.payload).includes('8d492b37'), false);
  const currentOrder = sqlite.prepare(`SELECT o.artwork_id AS artwork_id
    FROM catalog_store_order o JOIN catalog_artworks a ON a.id=o.artwork_id
    ORDER BY o.position, a.stable_id`).all().map((row) => row.artwork_id);
  const orderVersion = sqlite.prepare('SELECT version FROM catalog_store_order_state WHERE id=1').get().version;
  const mismatchedIds = currentOrder.length ? [] : ['http-art-arch1'];
  assert.equal((await call(env, '/api/app/orders/store-order?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-query-1', expected_version: orderVersion, ordered_artwork_ids: currentOrder}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-order-buyer-1', expected_version: orderVersion, ordered_artwork_ids: currentOrder}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', expected_version: orderVersion, ordered_artwork_ids: currentOrder}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-shape-1', expected_version: orderVersion}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-order-hebr-1',
      expected_version: orderVersion,
      ordered_artwork_ids: currentOrder,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-order-pay-1',
      expected_version: orderVersion,
      ordered_artwork_ids: currentOrder,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-order-photo-1',
      expected_version: orderVersion,
      ordered_artwork_ids: currentOrder,
      photo: 'order.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-mismatch-1', expected_version: orderVersion, ordered_artwork_ids: mismatchedIds}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-stale-1', expected_version: orderVersion + 9, ordered_artwork_ids: currentOrder}
  })).response.status, 409);
  const savedOrder = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-0001', expected_version: orderVersion, ordered_artwork_ids: currentOrder}
  });
  assert.equal(savedOrder.response.status, 201);
  assert.equal(savedOrder.payload.saved, true);
  assert.equal(savedOrder.payload.version, orderVersion + 1);
  assert.equal(savedOrder.payload.item_count, currentOrder.length);
  assert.equal(savedOrder.payload.catalog_published, false);
  assert.equal(savedOrder.payload.payment_executed, false);
  assert.equal(savedOrder.payload.theology_decided, false);
  assert.equal('ordered_artwork_ids' in savedOrder.payload, false);
  assert.equal(currentOrder.every((id) => !JSON.stringify(savedOrder.payload).includes(id)), true);
  const replayedOrder = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-0001', expected_version: orderVersion, ordered_artwork_ids: currentOrder}
  });
  assert.equal(replayedOrder.response.status, 200);
  assert.equal(replayedOrder.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-order-0001', expected_version: orderVersion + 1, ordered_artwork_ids: currentOrder}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/store-order?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/store-order', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/store-order', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order?request_id=http-order-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/store-order?request_id=http-order-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/store-order?request_id=http-order-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readOrder = await call(env, '/api/app/orders/store-order?request_id=http-order-0001', {token: ownerToken});
  assert.equal(readOrder.response.status, 200);
  assert.equal(readOrder.payload.found, true);
  assert.equal(readOrder.payload.saved, true);
  assert.equal(readOrder.payload.version, orderVersion + 1);
  assert.equal(readOrder.payload.item_count, currentOrder.length);
  assert.equal(readOrder.payload.catalog_published, false);
  assert.equal(readOrder.payload.payment_executed, false);
  assert.equal(readOrder.payload.live_email_sent, false);
  assert.equal(readOrder.payload.theology_decided, false);
  assert.equal(JSON.stringify(readOrder.payload).includes('request_hash'), false);
  assert.equal(currentOrder.every((id) => !JSON.stringify(readOrder.payload).includes(id)), true);
  assert.equal((await call(env, '/api/app/orders/draft-check?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-query-1', offered_for_sale: false}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-draft-buyer-1', offered_for_sale: false}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'short', offered_for_sale: false}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-sale-01', storefront_key: 'HEBREW_JEWISH', offered_for_sale: false}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-pay-001', offered_for_sale: false, payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-photo-1', offered_for_sale: false, photo: 'x'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-title-1', offered_for_sale: false, title: 'Hidden title'}
  })).response.status, 400);
  const checkedDisplayDraft = await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-check-1', offered_for_sale: false}
  });
  assert.equal(checkedDisplayDraft.response.status, 201);
  assert.equal(checkedDisplayDraft.payload.valid, true);
  assert.equal(checkedDisplayDraft.payload.offered_for_sale, false);
  assert.equal(checkedDisplayDraft.payload.field_error_count, 0);
  assert.equal(checkedDisplayDraft.payload.catalog_published, false);
  assert.equal(checkedDisplayDraft.payload.payment_executed, false);
  assert.equal(checkedDisplayDraft.payload.photo_accepted, false);
  assert.equal(checkedDisplayDraft.payload.theology_decided, false);
  assert.equal(JSON.stringify(checkedDisplayDraft.payload).includes('title'), false);
  assert.equal(JSON.stringify(checkedDisplayDraft.payload).includes('cents'), false);
  const replayedDisplayDraft = await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-check-1', offered_for_sale: false}
  });
  assert.equal(replayedDisplayDraft.response.status, 200);
  assert.equal(replayedDisplayDraft.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/draft-check', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-draft-check-1', offered_for_sale: true}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/draft-check?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/draft-check', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/draft-check', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/draft-check?request_id=http-draft-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/draft-check?request_id=http-draft-check-1&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/draft-check?request_id=http-draft-check-1&photo=1', {token: ownerToken})).response.status, 400);
  const readDisplayDraft = await call(env, '/api/app/orders/draft-check?request_id=http-draft-check-1', {token: ownerToken});
  assert.equal(readDisplayDraft.response.status, 200);
  assert.equal(readDisplayDraft.payload.found, true);
  assert.equal(readDisplayDraft.payload.valid, true);
  assert.equal(readDisplayDraft.payload.offered_for_sale, false);
  assert.equal(readDisplayDraft.payload.field_error_count, 0);
  assert.equal(readDisplayDraft.payload.catalog_published, false);
  assert.equal(readDisplayDraft.payload.payment_executed, false);
  assert.equal(readDisplayDraft.payload.live_email_sent, false);
  assert.equal(readDisplayDraft.payload.photo_accepted, false);
  assert.equal(readDisplayDraft.payload.theology_decided, false);
  assert.equal(JSON.stringify(readDisplayDraft.payload).includes('request_hash'), false);
  assert.equal(JSON.stringify(readDisplayDraft.payload).includes('title'), false);
  assert.equal((await call(env, '/api/app/catalog/legacy-count?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/legacy-count', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/legacy-count?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/legacy-count?payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/legacy-count?photo=1', {token: ownerToken})).response.status, 400);
  const legacyCount = await call(env, '/api/app/catalog/legacy-count', {token: ownerToken});
  assert.equal(legacyCount.response.status, 200);
  assert.equal(Number.isSafeInteger(legacyCount.payload.item_count), true);
  assert.equal(legacyCount.payload.item_count >= 0, true);
  assert.equal(legacyCount.payload.state, legacyCount.payload.item_count > 0 ? 'ready' : 'empty');
  assert.equal(legacyCount.payload.catalog_published, false);
  assert.equal(legacyCount.payload.payment_executed, false);
  assert.equal(legacyCount.payload.theology_decided, false);
  assert.equal(JSON.stringify(legacyCount.payload).includes('title'), false);
  assert.equal(JSON.stringify(legacyCount.payload).includes('currency'), false);
  assert.equal(JSON.stringify(legacyCount.payload).includes('cents'), false);
  assert.equal(JSON.stringify(legacyCount.payload).includes('stable_id'), false);
  assert.equal((await call(env, '/api/app/catalog/legacy-item?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/legacy-item', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/legacy-item?stable_id=http-art-missing-0001&storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/legacy-item?stable_id=http-art-missing-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/legacy-item?stable_id=http-art-missing-0001&photo=1', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/legacy-item', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/legacy-item?stable_id=http-art-missing-0001', {token: ownerToken})).response.status, 404);
  const legacyStable = sqlite.prepare(`SELECT a.stable_id AS stable_id
    FROM catalog_artworks a JOIN catalog_artwork_heads h ON h.artwork_id=a.id
    WHERE h.archived_at IS NULL AND h.published_revision_id IS NOT NULL
    LIMIT 1`).get();
  if (legacyStable?.stable_id) {
    const legacyItem = await call(env, `/api/app/catalog/legacy-item?stable_id=${encodeURIComponent(legacyStable.stable_id)}`, {token: ownerToken});
    assert.equal(legacyItem.response.status, 200);
    assert.equal(legacyItem.payload.found, true);
    assert.equal(typeof legacyItem.payload.offered_for_sale, 'boolean');
    assert.equal(typeof legacyItem.payload.sale_ready, 'boolean');
    assert.equal(legacyItem.payload.catalog_published, false);
    assert.equal(legacyItem.payload.payment_executed, false);
    assert.equal(legacyItem.payload.theology_decided, false);
    assert.equal(JSON.stringify(legacyItem.payload).includes(legacyStable.stable_id), false);
    assert.equal(JSON.stringify(legacyItem.payload).includes('title'), false);
    assert.equal(JSON.stringify(legacyItem.payload).includes('cents'), false);
  } else {
    assert.equal(legacyCount.payload.item_count, 0);
  }
  assert.equal((await call(env, '/api/app/catalog/public-scope?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/public-scope', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/public-scope', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/public-scope?slug=hebrew-jewish', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/public-scope?slug=not-a-scope', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/public-scope?slug=catholic-christian&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/public-scope?slug=catholic-christian&photo=1', {token: ownerToken})).response.status, 400);
  const catalogScope = await call(env, '/api/app/catalog/public-scope?slug=catholic-christian', {token: ownerToken});
  assert.equal(catalogScope.response.status, 200);
  assert.equal(catalogScope.payload.slug, 'catholic-christian');
  assert.equal(catalogScope.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(catalogScope.payload.recognized, true);
  assert.equal(catalogScope.payload.catalog_published, false);
  assert.equal(catalogScope.payload.payment_executed, false);
  assert.equal(catalogScope.payload.theology_decided, false);
  assert.equal(JSON.stringify(catalogScope.payload).includes('00000000'), false);
  assert.equal(JSON.stringify(catalogScope.payload).includes('storefront_id'), false);
  assert.equal((await call(env, '/api/app/catalog/membership-count?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/membership-count', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/membership-count', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/membership-count?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/membership-count?storefront_key=NOT_A_STORE', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/membership-count?storefront_key=CATHOLIC_CHRISTIAN&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/membership-count?storefront_key=CATHOLIC_CHRISTIAN&photo=1', {token: ownerToken})).response.status, 400);
  const membershipCount = await call(env, '/api/app/catalog/membership-count?storefront_key=CATHOLIC_CHRISTIAN', {token: ownerToken});
  assert.equal(membershipCount.response.status, 200);
  assert.equal(membershipCount.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(Number.isInteger(membershipCount.payload.membership_count), true);
  assert.equal(membershipCount.payload.membership_count >= 0, true);
  assert.equal(membershipCount.payload.state, membershipCount.payload.membership_count ? 'ready' : 'empty');
  assert.equal(membershipCount.payload.catalog_published, false);
  assert.equal(membershipCount.payload.payment_executed, false);
  assert.equal(membershipCount.payload.theology_decided, false);
  assert.equal(JSON.stringify(membershipCount.payload).includes('title'), false);
  assert.equal(JSON.stringify(membershipCount.payload).includes('stable_id'), false);
  assert.equal(JSON.stringify(membershipCount.payload).includes('content_hash'), false);
  assert.equal((await call(env, '/api/app/catalog/search-scope?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/search-scope', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/search-scope', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/search-scope?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/search-scope?storefront_key=NOT_A_STORE', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN&q=rosary', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN&photo=1', {token: ownerToken})).response.status, 400);
  const searchScope = await call(env, '/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN&faith=Jewish', {token: ownerToken});
  assert.equal(searchScope.response.status, 200);
  assert.equal(searchScope.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(searchScope.payload.scope_accepted, true);
  assert.equal(searchScope.payload.faith_inferred, false);
  assert.equal(searchScope.payload.catalog_published, false);
  assert.equal(searchScope.payload.payment_executed, false);
  assert.equal(searchScope.payload.theology_decided, false);
  assert.equal(JSON.stringify(searchScope.payload).includes('Jewish'), false);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 503);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront?storefront_key=NOT_A_STORE', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront?storefront_key=CATHOLIC_CHRISTIAN&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/commerce-storefront?storefront_key=CATHOLIC_CHRISTIAN&photo=1', {token: ownerToken})).response.status, 400);
  const commerceGate = await call(env, '/api/app/orders/commerce-storefront?storefront_key=CATHOLIC_CHRISTIAN', {token: ownerToken});
  assert.equal(commerceGate.response.status, 200);
  assert.equal(commerceGate.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(commerceGate.payload.executable, true);
  assert.equal(commerceGate.payload.publication_blocked_by_calibration, false);
  assert.equal(commerceGate.payload.commerce_blocked_by_calibration, false);
  assert.equal(commerceGate.payload.order_created, false);
  assert.equal(commerceGate.payload.payment_executed, false);
  assert.equal(commerceGate.payload.provider_called, false);
  assert.equal(commerceGate.payload.catalog_published, false);
  assert.equal(commerceGate.payload.theology_decided, false);
  assert.equal(JSON.stringify(commerceGate.payload).includes('00000000'), false);
  assert.equal((await call(env, '/api/app/ops-health/calibration?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/ops-health/calibration', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/ops-health/calibration?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/ops-health/calibration?photo=1', {token: ownerToken})).response.status, 404);
  const calibration = await call(env, '/api/app/ops-health/calibration', {token: ownerToken});
  assert.equal(calibration.response.status, 200);
  assert.equal(calibration.payload.calibration_mode, false);
  assert.equal(calibration.payload.publication_blocked_by_calibration, false);
  assert.equal(calibration.payload.checkout_blocked_by_calibration, false);
  assert.equal(calibration.payload.catalog_published, false);
  assert.equal(calibration.payload.payment_executed, false);
  assert.equal(calibration.payload.theology_decided, false);
  assert.equal((await call(env, '/api/app/orders/ai-budget?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget?payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget?photo=1', {token: ownerToken})).response.status, 400);
  const imageBudget = await call(env, '/api/app/orders/ai-budget', {token: ownerToken});
  assert.equal(imageBudget.response.status, 200);
  assert.match(imageBudget.payload.month_utc, /^\d{4}-\d{2}$/);
  assert.equal(Number.isSafeInteger(imageBudget.payload.monthly_image_cap), true);
  assert.equal(Number.isSafeInteger(imageBudget.payload.remaining_images), true);
  assert.equal(imageBudget.payload.remaining_images, Math.max(0, imageBudget.payload.monthly_image_cap - imageBudget.payload.attempted_images));
  assert.equal(typeof imageBudget.payload.exhausted, 'boolean');
  assert.equal(imageBudget.payload.catalog_published, false);
  assert.equal(imageBudget.payload.payment_executed, false);
  assert.equal(imageBudget.payload.file_uploaded, false);
  assert.equal(imageBudget.payload.theology_decided, false);
  assert.equal(JSON.stringify(imageBudget.payload).includes('cents'), false);
  assert.equal(JSON.stringify(imageBudget.payload).includes('microusd'), false);
  assert.equal((await call(env, '/api/app/orders/ai-budget/policy?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/policy', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/policy?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/policy?payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/policy?photo=1', {token: ownerToken})).response.status, 400);
  const imagePolicy = await call(env, '/api/app/orders/ai-budget/policy', {token: ownerToken});
  assert.equal(imagePolicy.response.status, 200);
  assert.equal(imagePolicy.payload.monthly_image_cap, 100);
  assert.equal(imagePolicy.payload.max_images_per_action, 4);
  assert.equal(imagePolicy.payload.model_called, false);
  assert.equal(imagePolicy.payload.catalog_published, false);
  assert.equal(imagePolicy.payload.payment_executed, false);
  assert.equal(imagePolicy.payload.theology_decided, false);
  assert.equal(JSON.stringify(imagePolicy.payload).includes('cents'), false);
  assert.equal(JSON.stringify(imagePolicy.payload).includes('microusd'), false);
  assert.equal((await call(env, '/api/app/orders/ai-budget/month?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/month', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/month?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/month?photo=1', {token: ownerToken})).response.status, 404);
  const imageMonth = await call(env, '/api/app/orders/ai-budget/month', {token: ownerToken});
  assert.equal(imageMonth.response.status, 200);
  assert.equal(imageMonth.payload.month_utc, new Date().toISOString().slice(0, 7));
  assert.equal(imageMonth.payload.model_called, false);
  assert.equal(imageMonth.payload.catalog_published, false);
  assert.equal(imageMonth.payload.payment_executed, false);
  assert.equal(imageMonth.payload.theology_decided, false);
  assert.equal(JSON.stringify(imageMonth.payload).includes('cents'), false);
  assert.equal((await call(env, '/api/app/orders/ai-assist/capabilities?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-assist/capabilities', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-assist/capabilities?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-assist/capabilities?photo=1', {token: ownerToken})).response.status, 404);
  const assistCapabilities = await call(env, '/api/app/orders/ai-assist/capabilities', {token: ownerToken});
  assert.equal(assistCapabilities.response.status, 200);
  assert.equal(assistCapabilities.payload.enabled, false);
  assert.equal(assistCapabilities.payload.binding_configured, false);
  assert.equal(assistCapabilities.payload.model_configured, false);
  assert.equal(assistCapabilities.payload.gateway_configured, false);
  assert.equal(assistCapabilities.payload.json_schema_requested, true);
  assert.equal(assistCapabilities.payload.prompt_version, 'listing-copilot-v4');
  assert.equal(assistCapabilities.payload.model_called, false);
  assert.equal(assistCapabilities.payload.catalog_published, false);
  assert.equal(assistCapabilities.payload.payment_executed, false);
  assert.equal(assistCapabilities.payload.theology_decided, false);
  assert.equal(JSON.stringify(assistCapabilities.payload).includes('llama'), false);
  assert.equal(JSON.stringify(assistCapabilities.payload).includes('@cf'), false);
  const budgetCreatedAt = Math.floor(Date.now() / 1000);
  const budgetMonth = new Date(budgetCreatedAt * 1000).toISOString().slice(0, 7);
  sqlite.prepare(`INSERT OR IGNORE INTO catalog_ai_budget_months(
    month_utc,image_cap,budget_microusd,max_images_per_action,created_at,updated_at
  ) VALUES(?,?,?,?,?,?)`).run(budgetMonth, 100, 5000000, 4, budgetCreatedAt, budgetCreatedAt);
  sqlite.prepare(`INSERT INTO catalog_ai_inference_ledger(
    id,action_id,month_utc,image_count,model_id,state,estimated_cost_microusd,usage_json,actor,created_at
  ) VALUES(?,?,?,?,?,'reserved',0,'{}',?,?)`).run(
    'ai-http-fail-0001', 'ai-action-http-fail-01', budgetMonth, 1, 'local-none', 'http-owner', budgetCreatedAt
  );
  sqlite.prepare(`INSERT INTO catalog_ai_inference_ledger(
    id,action_id,month_utc,image_count,model_id,state,estimated_cost_microusd,usage_json,actor,created_at
  ) VALUES(?,?,?,?,?,'reserved',0,'{}',?,?)`).run(
    'ai-http-done-0001', 'ai-action-http-done-01', budgetMonth, 1, 'local-none', 'http-owner', budgetCreatedAt
  );
  sqlite.prepare(`UPDATE catalog_ai_inference_ledger
    SET state='completed',actual_cost_microusd=0,usage_json='{}',reconciled_at=?
    WHERE id=?`).run(budgetCreatedAt, 'ai-http-done-0001');
  const failBody = {request_id: 'http-ai-fail-0001', reservation_id: 'ai-http-fail-0001'};
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail?foo=1', {
    method: 'POST', token: ownerToken, body: failBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: buyer.token, body: failBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {request_id: 'short', reservation_id: 'ai-http-fail-0001'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {...failBody, request_id: 'http-ai-fail-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {...failBody, request_id: 'http-ai-fail-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {...failBody, request_id: 'http-ai-fail-photo', photo: 'shot.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {...failBody, request_id: 'http-ai-fail-cost', actual_cost_cents: 5}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {request_id: 'http-ai-fail-miss', reservation_id: 'ai-http-missing-01'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: {request_id: 'http-ai-fail-done', reservation_id: 'ai-http-done-0001'}
  })).response.status, 409);
  const failedBudget = await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: failBody
  });
  assert.equal(failedBudget.response.status, 201);
  assert.equal(failedBudget.payload.state, 'failed');
  assert.equal(failedBudget.payload.reservation_id, 'ai-http-fail-0001');
  assert.equal(failedBudget.payload.model_called, false);
  assert.equal(failedBudget.payload.file_uploaded, false);
  assert.equal(failedBudget.payload.catalog_published, false);
  assert.equal(failedBudget.payload.payment_executed, false);
  assert.equal(failedBudget.payload.theology_decided, false);
  assert.equal(failedBudget.payload.idempotent, false);
  assert.equal(JSON.stringify(failedBudget.payload).includes('microusd'), false);
  assert.equal(JSON.stringify(failedBudget.payload).includes('cents'), false);
  assert.equal(sqlite.prepare('SELECT state FROM catalog_ai_inference_ledger WHERE id=?').get('ai-http-fail-0001').state, 'failed');
  const replayedBudget = await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken, body: failBody
  });
  assert.equal(replayedBudget.response.status, 200);
  assert.equal(replayedBudget.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {
    method: 'POST', token: ownerToken,     body: {request_id: 'http-ai-fail-0001', reservation_id: 'ai-http-done-0001'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail?request_id=http-ai-fail-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail?request_id=http-ai-fail-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/ai-budget/fail?request_id=http-ai-fail-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readFailedBudget = await call(env, '/api/app/orders/ai-budget/fail?request_id=http-ai-fail-0001', {token: ownerToken});
  assert.equal(readFailedBudget.response.status, 200);
  assert.equal(readFailedBudget.payload.found, true);
  assert.equal(readFailedBudget.payload.state, 'failed');
  assert.equal(readFailedBudget.payload.model_called, false);
  assert.equal(readFailedBudget.payload.file_uploaded, false);
  assert.equal(readFailedBudget.payload.catalog_published, false);
  assert.equal(readFailedBudget.payload.payment_executed, false);
  assert.equal(readFailedBudget.payload.theology_decided, false);
  assert.equal(JSON.stringify(readFailedBudget.payload).includes('reservation_id'), false);
  assert.equal(JSON.stringify(readFailedBudget.payload).includes('request_hash'), false);
  assert.equal(JSON.stringify(readFailedBudget.payload).includes('cents'), false);
  assert.equal(JSON.stringify(readFailedBudget.payload).includes('microusd'), false);
  assert.equal((await call(env, '/api/app/orders/engraving/profile', {token: buyer.token})).response.status, 400);
  const emptyApparel = await call(env, '/api/app/orders/apparel', {token: buyer.token});
  assert.equal(emptyApparel.response.status, 200);
  assert.equal(emptyApparel.payload.state, 'empty');
  assert.equal(emptyApparel.payload.photo_uploaded, false);
  assert.equal(emptyApparel.payload.order_placed, false);
  assert.equal((await call(env, '/api/app/orders/apparel?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/apparel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-apparel-buyer',
      option_code: 'parish-tee-m-navy',
      size_code: 'M',
      color_code: 'navy',
      label: 'Buyer cannot save'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/apparel', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-apparel-photo',
      option_code: 'parish-tee-m-navy',
      size_code: 'M',
      color_code: 'navy',
      label: 'Would attach a photo',
      photo: 'shirt.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/apparel', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-apparel-hebr',
      option_code: 'parish-tee-m-navy',
      size_code: 'M',
      color_code: 'navy',
      label: 'Would invent Hebrew goods',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedApparel = await call(env, '/api/app/orders/apparel', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-apparel-0001',
      option_code: 'parish-tee-m-navy',
      size_code: 'M',
      color_code: 'navy',
      label: 'Parish tee, medium navy'
    }
  });
  assert.equal(savedApparel.response.status, 201);
  assert.equal(savedApparel.payload.payment_executed, false);
  assert.equal(savedApparel.payload.photo_uploaded, false);
  assert.equal((await call(env, '/api/app/orders/apparel?request_id=http-apparel-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/apparel?request_id=http-apparel-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/apparel?request_id=http-apparel-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/apparel?request_id=http-apparel-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readApparel = await call(env, '/api/app/orders/apparel?request_id=http-apparel-0001', {token: ownerToken});
  assert.equal(readApparel.response.status, 200);
  assert.equal(readApparel.payload.found, true);
  assert.equal(readApparel.payload.option_code, 'parish-tee-m-navy');
  assert.equal(readApparel.payload.size_code, 'M');
  assert.equal(readApparel.payload.color_code, 'navy');
  assert.equal(readApparel.payload.enabled, true);
  assert.equal(readApparel.payload.faith_scope, 'CATHOLIC');
  assert.equal(readApparel.payload.photo_uploaded, false);
  assert.equal(readApparel.payload.order_placed, false);
  assert.equal(readApparel.payload.payment_executed, false);
  assert.equal(readApparel.payload.theology_decided, false);
  assert.equal(JSON.stringify(readApparel.payload).includes('Parish tee'), false);
  assert.equal(JSON.stringify(readApparel.payload).includes('label'), false);
  assert.equal(JSON.stringify(readApparel.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(readApparel.payload).includes('option_id'), false);
  const listedApparel = await call(env, '/api/app/orders/apparel', {token: buyer.token});
  assert.equal(listedApparel.payload.items[0].option_code, 'parish-tee-m-navy');
  const apparelDetail = await call(env, '/api/app/orders/apparel/option?option_code=parish-tee-m-navy', {token: buyer.token});
  assert.equal(apparelDetail.response.status, 200);
  assert.equal(apparelDetail.payload.size_code, 'M');
  const checkedApparel = await call(env, '/api/app/orders/apparel/check', {
    method: 'POST',
    token: buyer.token,
    body: {size_code: 'M', color_code: 'navy'}
  });
  assert.equal(checkedApparel.response.status, 200);
  assert.equal(checkedApparel.payload.available, true);
  assert.equal(checkedApparel.payload.order_placed, false);
  assert.equal((await call(env, '/api/app/orders/apparel/check', {
    method: 'POST',
    token: buyer.token,
    body: {size_code: 'XL', color_code: 'gold'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/apparel/option', {token: buyer.token})).response.status, 400);
  const emptyLead = await call(env, '/api/app/orders/lead-times', {token: buyer.token});
  assert.equal(emptyLead.response.status, 200);
  assert.equal(emptyLead.payload.state, 'empty');
  assert.equal(emptyLead.payload.shipment_created, false);
  assert.equal((await call(env, '/api/app/orders/lead-times?foo=1', {token: buyer.token})).response.status, 404);
  const leadMembership = seedPublishedCatholic(sqlite, 'lead');
  assert.equal((await call(env, '/api/app/orders/lead-times', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lead-buyer',
      membership_id: leadMembership,
      stock_policy: 'MADE_TO_ORDER',
      lead_time_days_estimate: 14
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/lead-times', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lead-pay',
      membership_id: leadMembership,
      stock_policy: 'MADE_TO_ORDER',
      lead_time_days_estimate: 14,
      payment_executed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/lead-times', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lead-hebr',
      membership_id: leadMembership,
      stock_policy: 'MADE_TO_ORDER',
      lead_time_days_estimate: 14,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedLead = await call(env, '/api/app/orders/lead-times', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lead-0001',
      membership_id: leadMembership,
      stock_policy: 'MADE_TO_ORDER',
      lead_time_days_estimate: 14
    }
  });
  assert.equal(savedLead.response.status, 201);
  assert.equal(savedLead.payload.lead_time_days_estimate, 14);
  assert.equal(savedLead.payload.guaranteed, false);
  assert.equal(savedLead.payload.shipment_created, false);
  const listedLead = await call(env, '/api/app/orders/lead-times', {token: buyer.token});
  assert.equal(listedLead.payload.items[0].membership_id, leadMembership);
  const leadDetail = await call(env, `/api/app/orders/lead-time?membership_id=${leadMembership}`, {token: buyer.token});
  assert.equal(leadDetail.response.status, 200);
  assert.equal(leadDetail.payload.estimate_kind, 'MANUFACTURING_ESTIMATE');
  assert.equal((await call(env, '/api/app/orders/lead-time?membership_id=http-mem-missing', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/lead-times', {token: maker.token})).response.status, 403);
  const kindList = await call(env, '/api/app/orders/product-kinds', {token: buyer.token});
  assert.equal(kindList.response.status, 200);
  assert.equal(kindList.payload.items.some((item) => item.kind_code === 'ROSARY'), true);
  assert.equal(kindList.payload.payment_executed, false);
  assert.equal(kindList.payload.photo_uploaded, false);
  assert.equal((await call(env, '/api/app/orders/product-kinds?foo=1', {token: buyer.token})).response.status, 404);
  const kindMembership = seedPublishedCatholic(sqlite, 'kind');
  assert.equal((await call(env, `/api/app/orders/product-kind?membership_id=${kindMembership}`, {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/product-kinds', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-kind-buyer', membership_id: kindMembership, kind_code: 'ROSARY'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/product-kinds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-kind-photo',
      membership_id: kindMembership,
      kind_code: 'ROSARY',
      photo: 'rosary.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/product-kinds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-kind-hebr',
      membership_id: kindMembership,
      kind_code: 'ROSARY',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedKind = await call(env, '/api/app/orders/product-kinds', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-kind-0001', membership_id: kindMembership, kind_code: 'ROSARY'}
  });
  assert.equal(savedKind.response.status, 201);
  assert.equal(savedKind.payload.kind_code, 'ROSARY');
  assert.equal(savedKind.payload.order_placed, false);
  assert.equal('public_title' in savedKind.payload, false);
  const kindDetail = await call(env, `/api/app/orders/product-kind?membership_id=${kindMembership}`, {token: buyer.token});
  assert.equal(kindDetail.response.status, 200);
  assert.equal(kindDetail.payload.kind_label, 'Rosary');
  const emptyVariants = await call(env, '/api/app/orders/variants?kind_code=ROSARY', {token: buyer.token});
  assert.equal(emptyVariants.response.status, 200);
  assert.equal(emptyVariants.payload.state, 'empty');
  assert.equal(emptyVariants.payload.price_selected, false);
  assert.equal((await call(env, '/api/app/orders/variants', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/variants?kind_code=ROSARY&foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/variants', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-var-buyer',
      kind_code: 'ROSARY',
      variant_code: 'cord-brown',
      label: 'Brown cord',
      size_label: 'Standard',
      material_label: 'Wood',
      sku_descriptor: 'rosary-cord-brown'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/variants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-var-price',
      kind_code: 'ROSARY',
      variant_code: 'cord-brown',
      label: 'Would set a price',
      sku_descriptor: 'rosary-cord-brown',
      price: 1200
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/variants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-var-hebr',
      kind_code: 'ROSARY',
      variant_code: 'cord-brown',
      label: 'Would invent Hebrew goods',
      sku_descriptor: 'rosary-cord-brown',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/variants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-var-paint',
      kind_code: 'ORIGINAL_PAINTING',
      variant_code: 'large',
      label: 'Large original',
      sku_descriptor: 'painting-large'
    }
  })).response.status, 400);
  const savedVariant = await call(env, '/api/app/orders/variants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-var-0001',
      kind_code: 'ROSARY',
      variant_code: 'cord-brown',
      label: 'Brown cord',
      size_label: 'Standard',
      material_label: 'Wood',
      sku_descriptor: 'rosary-cord-brown'
    }
  });
  assert.equal(savedVariant.response.status, 201);
  assert.equal(savedVariant.payload.price_selected, false);
  assert.equal(savedVariant.payload.photo_uploaded, false);
  assert.equal(savedVariant.payload.order_placed, false);
  const listedVariants = await call(env, '/api/app/orders/variants?kind_code=ROSARY', {token: buyer.token});
  assert.equal(listedVariants.payload.items[0].variant_code, 'cord-brown');
  const variantDetail = await call(
    env,
    `/api/app/orders/variant?variant_id=${savedVariant.payload.variant_id}`,
    {token: buyer.token}
  );
  assert.equal(variantDetail.response.status, 200);
  assert.equal(variantDetail.payload.size_label, 'Standard');
  assert.equal(variantDetail.payload.material_label, 'Wood');
  const boundaries = await call(env, '/api/app/orders/boundaries', {token: buyer.token});
  assert.equal(boundaries.response.status, 200);
  assert.equal(boundaries.payload.items.length, 3);
  assert.equal(boundaries.payload.faith_inferred, false);
  assert.equal(boundaries.payload.listing_published, false);
  assert.equal((await call(env, '/api/app/orders/boundaries?foo=1', {token: buyer.token})).response.status, 404);
  const offertoryBoundary = await call(env, '/api/app/orders/boundary?boundary_code=OFFERTORY_NO1', {token: buyer.token});
  assert.equal(offertoryBoundary.response.status, 200);
  assert.equal(offertoryBoundary.payload.status, 'CATHOLIC_ONLY');
  assert.equal(offertoryBoundary.payload.donor_data_allowed, false);
  assert.equal((await call(env, '/api/app/orders/boundaries/catholic-only', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-bound-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/boundaries/catholic-only', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-bound-donor', include_donor_data: true}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/boundaries/catholic-only', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-bound-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  const checkedOffertory = await call(env, '/api/app/orders/boundaries/catholic-only', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-bound-off-1'}
  });
  assert.equal(checkedOffertory.response.status, 201);
  assert.equal(checkedOffertory.payload.donor_data_exposed, false);
  assert.equal(checkedOffertory.payload.hebrew_storefront_allowed, false);
  assert.equal(checkedOffertory.payload.listing_published, false);
  const checkedMarket = await call(env, '/api/app/orders/boundaries/marketplace', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-bound-mkt-1'}
  });
  assert.equal(checkedMarket.response.status, 201);
  assert.equal(checkedMarket.payload.executable, false);
  assert.equal(checkedMarket.payload.seller_registration_allowed, false);
  assert.equal(checkedMarket.payload.listing_published, false);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace?request_id=http-bound-mkt-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace?request_id=http-bound-mkt-1&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/boundaries/marketplace?request_id=http-bound-mkt-1&photo=1', {token: ownerToken})).response.status, 400);
  const readMarketGate = await call(env, '/api/app/orders/boundaries/marketplace?request_id=http-bound-mkt-1', {token: ownerToken});
  assert.equal(readMarketGate.response.status, 200);
  assert.equal(readMarketGate.payload.found, true);
  assert.equal(readMarketGate.payload.boundary_code, 'CATHOLIC_MARKETPLACE_NO7');
  assert.equal(readMarketGate.payload.status, 'DEPENDENCY_GATED');
  assert.equal(readMarketGate.payload.dependency_gated, true);
  assert.equal(readMarketGate.payload.executable, false);
  assert.equal(readMarketGate.payload.seller_registration_allowed, false);
  assert.equal(readMarketGate.payload.listing_published, false);
  assert.equal(readMarketGate.payload.catalog_published, false);
  assert.equal(readMarketGate.payload.payment_executed, false);
  assert.equal(readMarketGate.payload.theology_decided, false);
  assert.equal(JSON.stringify(readMarketGate.payload).includes('content_hash'), false);
  assert.equal((await call(env, '/api/app/orders/boundaries', {token: maker.token})).response.status, 403);
  const emptyRetention = await call(env, '/api/app/cart/retention', {token: buyer.token});
  assert.equal(emptyRetention.response.status, 200);
  assert.equal(emptyRetention.payload.state, 'empty');
  assert.equal(emptyRetention.payload.rows_deleted, false);
  assert.equal(emptyRetention.payload.carts_merged, false);
  assert.equal((await call(env, '/api/app/cart/retention?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-ret-buyer', as_of: 1}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-ret-hebr', as_of: 1, storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-ret-pay', as_of: 1, payment_executed: true}
  })).response.status, 400);
  const savedRetention = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-ret-0001', as_of: 1}
  });
  assert.equal(savedRetention.response.status, 201);
  assert.equal(savedRetention.payload.expired_count, 0);
  assert.equal(savedRetention.payload.other_storefront_touched, false);
  assert.equal(savedRetention.payload.rows_deleted, false);
  assert.equal(savedRetention.payload.payment_executed, false);
  assert.equal('expired_cart_ids' in savedRetention.payload, false);
  assert.equal((await call(env, '/api/app/cart/retention?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/cart/retention?request_id=http-ret-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/cart/retention?request_id=http-ret-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/cart/retention?request_id=http-ret-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/cart/retention?request_id=http-ret-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readRetention = await call(env, '/api/app/cart/retention?request_id=http-ret-0001', {token: ownerToken});
  assert.equal(readRetention.response.status, 200);
  assert.equal(readRetention.payload.found, true);
  assert.equal(readRetention.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(readRetention.payload.expired_count, 0);
  assert.equal(readRetention.payload.other_storefront_touched, false);
  assert.equal(readRetention.payload.rows_deleted, false);
  assert.equal(readRetention.payload.carts_merged, false);
  assert.equal(readRetention.payload.payment_executed, false);
  assert.equal(readRetention.payload.live_email_sent, false);
  assert.equal(readRetention.payload.theology_decided, false);
  assert.equal(JSON.stringify(readRetention.payload).includes('run_id'), false);
  assert.equal(JSON.stringify(readRetention.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(readRetention.payload).includes('expired_cart'), false);
  assert.equal(JSON.stringify(readRetention.payload).includes('00000000'), false);
  const listedRetention = await call(env, '/api/app/cart/retention', {token: buyer.token});
  assert.equal(listedRetention.payload.state, 'ready');
  assert.equal(listedRetention.payload.items[0].run_id, savedRetention.payload.run_id);
  const retentionDetail = await call(
    env,
    `/api/app/cart/retention/run?run_id=${savedRetention.payload.run_id}`,
    {token: buyer.token}
  );
  assert.equal(retentionDetail.response.status, 200);
  assert.equal(retentionDetail.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal((await call(env, '/api/app/cart/retention', {token: maker.token})).response.status, 403);
  const emptySwitch = await call(env, '/api/app/cart/switch/checks', {token: buyer.token});
  assert.equal(emptySwitch.response.status, 200);
  assert.equal(emptySwitch.payload.state, 'empty');
  assert.equal(emptySwitch.payload.goods_invented, false);
  assert.equal(emptySwitch.payload.merge_performed, false);
  assert.equal((await call(env, '/api/app/cart/switch/checks?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/cart/switch/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-switch-buyer',
      from_storefront_key: 'CATHOLIC_CHRISTIAN',
      to_storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/cart/switch/checks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-switch-merge',
      from_storefront_key: 'CATHOLIC_CHRISTIAN',
      to_storefront_key: 'HEBREW_JEWISH',
      merge_requested: true
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/cart/switch/checks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-switch-pay',
      from_storefront_key: 'CATHOLIC_CHRISTIAN',
      to_storefront_key: 'HEBREW_JEWISH',
      payment_executed: true
    }
  })).response.status, 400);
  const savedSwitch = await call(env, '/api/app/cart/switch/checks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-switch-0001',
      from_storefront_key: 'CATHOLIC_CHRISTIAN',
      to_storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(savedSwitch.response.status, 201);
  assert.equal(savedSwitch.payload.other_cart_preserved, true);
  assert.equal(savedSwitch.payload.merge_performed, false);
  assert.equal(savedSwitch.payload.discard_performed, false);
  assert.equal(savedSwitch.payload.hebrew_inventory, false);
  assert.equal(savedSwitch.payload.goods_invented, false);
  assert.equal(savedSwitch.payload.payment_executed, false);
  const listedSwitch = await call(env, '/api/app/cart/switch/checks', {token: buyer.token});
  assert.equal(listedSwitch.payload.state, 'ready');
  assert.equal(listedSwitch.payload.items[0].from_storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(listedSwitch.payload.items[0].to_storefront_key, 'HEBREW_JEWISH');
  assert.equal((await call(env, '/api/app/cart/switch/checks', {token: maker.token})).response.status, 403);
  const emptyDelays = await call(env, '/api/app/orders/delays', {token: buyer.token});
  assert.equal(emptyDelays.response.status, 200);
  assert.equal(emptyDelays.payload.state, 'empty');
  assert.equal(emptyDelays.payload.customer_notified, false);
  assert.equal(emptyDelays.payload.money_moved, false);
  assert.equal((await call(env, '/api/app/orders/delays?foo=1', {token: buyer.token})).response.status, 404);
  const delayMembership = seedPublishedCatholic(sqlite, 'delay');
  const ownerAccount = sqlite.prepare("SELECT account_subject FROM member_accounts WHERE handle='sandbox-owner'").get();
  const ownerActor = {subject: ownerAccount.account_subject, ownerSubject: ownerAccount.account_subject};
  await setMembershipStockPolicy(env.DB, {
    requestId: 'http-delay-policy-01',
    membershipId: delayMembership,
    stockPolicy: 'MADE_TO_ORDER',
    leadTimeDaysEstimate: 7
  }, ownerActor);
  const pool = await upsertMtoMaterialPool(env.DB, {
    requestId: 'http-delay-pool-0001',
    materialCode: 'oak-bead',
    onHandUnits: 4
  }, ownerActor);
  const slot = await upsertMtoCapacitySlot(env.DB, {
    requestId: 'http-delay-slot-0001',
    workDate: '2026-12-20',
    capacityUnits: 2
  }, ownerActor);
  const delayReservation = await reserveMtoCapacity(env.DB, {
    requestId: 'http-delay-rsv-00001',
    membershipId: delayMembership,
    materialPoolId: pool.material_pool_id,
    capacitySlotId: slot.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, ownerActor);
  assert.equal((await call(env, '/api/app/orders/delays', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-delay-buyer',
      reservation_id: delayReservation.reservation_id,
      new_promise_date: '2026-12-27',
      reason_code: 'MATERIAL_DELAY'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/delays', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-delay-mail',
      reservation_id: delayReservation.reservation_id,
      new_promise_date: '2026-12-27',
      reason_code: 'MATERIAL_DELAY',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/delays', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-delay-pay',
      reservation_id: delayReservation.reservation_id,
      new_promise_date: '2026-12-27',
      reason_code: 'MATERIAL_DELAY',
      money_moved: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/delays', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-delay-hebr',
      reservation_id: delayReservation.reservation_id,
      new_promise_date: '2026-12-27',
      reason_code: 'MATERIAL_DELAY',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedDelay = await call(env, '/api/app/orders/delays', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-delay-0001',
      reservation_id: delayReservation.reservation_id,
      new_promise_date: '2026-12-27',
      reason_code: 'MATERIAL_DELAY'
    }
  });
  assert.equal(savedDelay.response.status, 201);
  assert.equal(savedDelay.payload.new_promise_date, '2026-12-27');
  assert.equal(savedDelay.payload.customer_notified, false);
  assert.equal(savedDelay.payload.money_moved, false);
  assert.equal(savedDelay.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/orders/delays?request_id=http-delay-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/delays?request_id=http-delay-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/delays?request_id=http-delay-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/delays?request_id=http-delay-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readDelay = await call(env, '/api/app/orders/delays?request_id=http-delay-0001', {token: ownerToken});
  assert.equal(readDelay.response.status, 200);
  assert.equal(readDelay.payload.found, true);
  assert.equal(readDelay.payload.previous_promise_date, savedDelay.payload.previous_promise_date);
  assert.equal(readDelay.payload.new_promise_date, '2026-12-27');
  assert.equal(readDelay.payload.reason_code, 'MATERIAL_DELAY');
  assert.equal(readDelay.payload.staff_task_status, 'OPEN');
  assert.equal(readDelay.payload.faith_scope, 'CATHOLIC');
  assert.equal(readDelay.payload.customer_notified, false);
  assert.equal(readDelay.payload.money_moved, false);
  assert.equal(readDelay.payload.live_email_sent, false);
  assert.equal(readDelay.payload.payment_executed, false);
  assert.equal(readDelay.payload.theology_decided, false);
  assert.equal(JSON.stringify(readDelay.payload).includes('notice_id'), false);
  assert.equal(JSON.stringify(readDelay.payload).includes('reservation_id'), false);
  assert.equal(JSON.stringify(readDelay.payload).includes('content_hash'), false);
  const listedDelays = await call(env, '/api/app/orders/delays', {token: buyer.token});
  assert.equal(listedDelays.payload.items[0].notice_id, savedDelay.payload.notice_id);
  const delayDetail = await call(
    env,
    `/api/app/orders/delay?notice_id=${savedDelay.payload.notice_id}`,
    {token: buyer.token}
  );
  assert.equal(delayDetail.response.status, 200);
  assert.equal(delayDetail.payload.reason_code, 'MATERIAL_DELAY');
  const acknowledged = await call(env, '/api/app/orders/delays/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-delay-ack-0001', notice_id: savedDelay.payload.notice_id}
  });
  assert.equal(acknowledged.response.status, 201);
  assert.equal(acknowledged.payload.staff_task_status, 'ACKNOWLEDGED');
  assert.equal(acknowledged.payload.customer_notified, false);
  const afterAck = await call(env, '/api/app/orders/delays', {token: buyer.token});
  assert.equal(afterAck.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/orders/delays', {token: maker.token})).response.status, 403);
  const emptyProofs = await call(env, '/api/app/orders/proofs', {token: buyer.token});
  assert.equal(emptyProofs.response.status, 200);
  assert.equal(emptyProofs.payload.state, 'empty');
  assert.equal(emptyProofs.payload.checkout_allowed, false);
  assert.equal(emptyProofs.payload.price_selected, false);
  assert.equal((await call(env, '/api/app/orders/proofs?foo=1', {token: buyer.token})).response.status, 404);
  const proofMembership = seedPublishedCatholic(sqlite, 'proof');
  assert.equal((await call(env, '/api/app/orders/proofs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-proof-buyer',
      membership_id: proofMembership,
      proof_kind: 'ENGRAVING',
      personalization_text: 'For Anna',
      configuration: {note: 'catholic-proof'}
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-proof-price',
      membership_id: proofMembership,
      proof_kind: 'ENGRAVING',
      personalization_text: 'For Anna',
      priced_cents: 1200
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-proof-photo',
      membership_id: proofMembership,
      proof_kind: 'ENGRAVING',
      personalization_text: 'For Anna',
      photo: 'proof.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-proof-hebr',
      membership_id: proofMembership,
      proof_kind: 'ENGRAVING',
      personalization_text: 'For Anna',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const savedProof = await call(env, '/api/app/orders/proofs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-proof-0001',
      membership_id: proofMembership,
      proof_kind: 'ENGRAVING',
      personalization_text: 'For Anna',
      configuration: {note: 'catholic-proof'}
    }
  });
  assert.equal(savedProof.response.status, 201);
  assert.equal(savedProof.payload.proof_kind, 'ENGRAVING');
  assert.equal(savedProof.payload.status, 'SUBMITTED');
  assert.equal(savedProof.payload.checkout_allowed, false);
  assert.equal(savedProof.payload.price_selected, false);
  assert.equal(savedProof.payload.photo_uploaded, false);
  assert.equal(savedProof.payload.order_placed, false);
  assert.equal('priced_cents' in savedProof.payload, false);
  assert.equal('personalization_text' in savedProof.payload, false);
  const listedProofs = await call(env, '/api/app/orders/proofs', {token: buyer.token});
  assert.equal(listedProofs.payload.items[0].proof_id, savedProof.payload.proof_id);
  const proofDetail = await call(
    env,
    `/api/app/orders/proof?proof_id=${savedProof.payload.proof_id}`,
    {token: buyer.token}
  );
  assert.equal(proofDetail.response.status, 200);
  assert.equal(proofDetail.payload.checkout_allowed, false);
  assert.equal('priced_cents' in proofDetail.payload, false);
  assert.equal((await call(env, '/api/app/orders/proofs', {token: maker.token})).response.status, 403);
  const priceBody = {
    request_id: 'http-proof-price-0001',
    proof_id: savedProof.payload.proof_id,
    priced_cents: 4500,
    lead_time_days: 14
  };
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: buyer.token,
    body: priceBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, request_id: 'http-proof-price-miss', proof_id: 'qproof-missing-0000000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, request_id: 'http-proof-price-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, request_id: 'http-proof-price-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, photo: 'proof.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, request_id: 'http-proof-price-bad', priced_cents: -1}
  })).response.status, 400);
  const pricedProof = await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: priceBody
  });
  assert.equal(pricedProof.response.status, 201);
  assert.equal(pricedProof.payload.proof_id, savedProof.payload.proof_id);
  assert.equal(pricedProof.payload.status, 'PRICED');
  assert.equal(pricedProof.payload.lead_time_days, 14);
  assert.equal(Number.isSafeInteger(pricedProof.payload.expires_at), true);
  assert.equal(pricedProof.payload.checkout_allowed, false);
  assert.equal(pricedProof.payload.price_returned, false);
  assert.equal(pricedProof.payload.payment_executed, false);
  assert.equal(pricedProof.payload.photo_uploaded, false);
  assert.equal(pricedProof.payload.order_placed, false);
  assert.equal(pricedProof.payload.live_email_sent, false);
  assert.equal(pricedProof.payload.faith_scope, 'CATHOLIC');
  assert.equal(pricedProof.payload.idempotent, false);
  assert.equal('priced_cents' in pricedProof.payload, false);
  assert.equal(JSON.stringify(pricedProof.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(pricedProof.payload).includes('4500'), false);
  const pricedReplay = await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: priceBody
  });
  assert.equal(pricedReplay.response.status, 200);
  assert.equal(pricedReplay.payload.proof_id, savedProof.payload.proof_id);
  assert.equal(pricedReplay.payload.status, 'PRICED');
  assert.equal(pricedReplay.payload.price_returned, false);
  assert.equal(pricedReplay.payload.idempotent, true);
  assert.equal('priced_cents' in pricedReplay.payload, false);
  assert.equal((await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, lead_time_days: 21}
  })).response.status, 409);
  const pricedAgain = await call(env, '/api/app/orders/proofs/price', {
    method: 'POST',
    token: ownerToken,
    body: {...priceBody, request_id: 'http-proof-price-0002', priced_cents: 4600, lead_time_days: 21}
  });
  assert.equal(pricedAgain.response.status, 201);
  assert.equal(pricedAgain.payload.status, 'PRICED');
  assert.equal(pricedAgain.payload.lead_time_days, 21);
  assert.equal(pricedAgain.payload.checkout_allowed, false);
  assert.equal(pricedAgain.payload.price_returned, false);
  assert.equal('priced_cents' in pricedAgain.payload, false);
  assert.equal(JSON.stringify(pricedAgain.payload).includes('4600'), false);
  const approveBody = {
    request_id: 'http-proof-appr-0001',
    proof_id: savedProof.payload.proof_id
  };
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: buyer.token,
    body: approveBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, request_id: 'http-proof-appr-miss', proof_id: 'qproof-missing-0000000000000002'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, request_id: 'http-proof-appr-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, request_id: 'http-proof-appr-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, photo: 'proof.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, request_id: 'http-proof-appr-mail', live_email_sent: true}
  })).response.status, 400);
  const approvedProof = await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: approveBody
  });
  assert.equal(approvedProof.response.status, 201);
  assert.equal(approvedProof.payload.proof_id, savedProof.payload.proof_id);
  assert.equal(approvedProof.payload.status, 'APPROVED');
  assert.equal(approvedProof.payload.lead_time_days, 21);
  assert.equal(Number.isSafeInteger(approvedProof.payload.expires_at), true);
  assert.equal(approvedProof.payload.checkout_allowed, true);
  assert.equal(approvedProof.payload.price_returned, false);
  assert.equal(approvedProof.payload.payment_executed, false);
  assert.equal(approvedProof.payload.photo_uploaded, false);
  assert.equal(approvedProof.payload.order_placed, false);
  assert.equal(approvedProof.payload.live_email_sent, false);
  assert.equal(approvedProof.payload.faith_scope, 'CATHOLIC');
  assert.equal(approvedProof.payload.idempotent, false);
  assert.equal('priced_cents' in approvedProof.payload, false);
  assert.equal(JSON.stringify(approvedProof.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(approvedProof.payload).includes('4600'), false);
  const approvedReplay = await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: approveBody
  });
  assert.equal(approvedReplay.response.status, 200);
  assert.equal(approvedReplay.payload.proof_id, savedProof.payload.proof_id);
  assert.equal(approvedReplay.payload.status, 'APPROVED');
  assert.equal(approvedReplay.payload.checkout_allowed, true);
  assert.equal(approvedReplay.payload.price_returned, false);
  assert.equal(approvedReplay.payload.idempotent, true);
  assert.equal('priced_cents' in approvedReplay.payload, false);
  assert.equal((await call(env, '/api/app/orders/proofs/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...approveBody, request_id: 'http-proof-appr-0002'}
  })).response.status, 409);
  const shippingOption = await upsertCheckoutShippingOption(env.DB, {
    requestId: 'http-proof-ship-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    optionCode: 'ground',
    label: 'Ground',
    amountCents: 0
  }, ownerActor);
  const taxProfile = await upsertCheckoutTaxProfile(env.DB, {
    requestId: 'http-proof-tax-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    regionCode: 'US-NJ',
    rateBps: 0
  }, ownerActor);
  const checkoutContext = await buildCheckoutContext(env.DB, {
    requestId: 'http-proof-ctx-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    cartCapabilityDigest: 'a'.repeat(64),
    shippingOptionId: shippingOption.shipping_option_id,
    taxProfileId: taxProfile.tax_profile_id,
    merchandiseCents: 0
  }, ownerActor);
  const bindBody = {
    request_id: 'http-proof-bind-0001',
    proof_id: savedProof.payload.proof_id,
    checkout_context_id: checkoutContext.checkout_context_id
  };
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: buyer.token,
    body: bindBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, request_id: 'http-proof-bind-miss', checkout_context_id: 'cctx-missing-000000000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, request_id: 'http-proof-bind-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, request_id: 'http-proof-bind-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, photo: 'proof.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, request_id: 'http-proof-bind-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, request_id: 'http-proof-bind-noproof', proof_id: 'qproof-missing-0000000000000003'}
  })).response.status, 404);
  const boundProof = await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: bindBody
  });
  assert.equal(boundProof.response.status, 201);
  assert.equal(boundProof.payload.proof_id, savedProof.payload.proof_id);
  assert.equal(boundProof.payload.checkout_context_id, checkoutContext.checkout_context_id);
  assert.equal(boundProof.payload.status, 'BOUND');
  assert.equal(typeof boundProof.payload.bind_id, 'string');
  assert.equal(boundProof.payload.payment_executed, false);
  assert.equal(boundProof.payload.price_returned, false);
  assert.equal(boundProof.payload.order_placed, false);
  assert.equal(boundProof.payload.live_email_sent, false);
  assert.equal(boundProof.payload.faith_scope, 'CATHOLIC');
  assert.equal(boundProof.payload.idempotent, false);
  assert.equal('priced_cents' in boundProof.payload, false);
  assert.equal('grand_total_cents' in boundProof.payload, false);
  assert.equal(JSON.stringify(boundProof.payload).includes('content_hash'), false);
  const boundReplay = await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: bindBody
  });
  assert.equal(boundReplay.response.status, 200);
  assert.equal(boundReplay.payload.bind_id, boundProof.payload.bind_id);
  assert.equal(boundReplay.payload.status, 'BOUND');
  assert.equal(boundReplay.payload.payment_executed, false);
  assert.equal(boundReplay.payload.idempotent, true);
  assert.equal('priced_cents' in boundReplay.payload, false);
  const otherContext = await buildCheckoutContext(env.DB, {
    requestId: 'http-proof-ctx-0002',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    cartCapabilityDigest: 'b'.repeat(64),
    shippingOptionId: shippingOption.shipping_option_id,
    taxProfileId: taxProfile.tax_profile_id,
    merchandiseCents: 0
  }, ownerActor);
  assert.equal((await call(env, '/api/app/orders/proofs/bind', {
    method: 'POST',
    token: ownerToken,
    body: {...bindBody, checkout_context_id: otherContext.checkout_context_id}
  })).response.status, 409);
  const shippingBody = {
    request_id: 'http-ship-opt-0001',
    option_code: 'parcel',
    label: 'Parcel',
    amount_cents: 6400
  };
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: buyer.token,
    body: shippingBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, request_id: 'http-ship-opt-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, request_id: 'http-ship-opt-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, photo: 'box.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, request_id: 'http-ship-opt-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, request_id: 'http-ship-opt-neg', amount_cents: -1}
  })).response.status, 400);
  const savedShipping = await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: shippingBody
  });
  assert.equal(savedShipping.response.status, 201);
  assert.equal(savedShipping.payload.option_code, 'parcel');
  assert.equal(savedShipping.payload.label, 'Parcel');
  assert.equal(savedShipping.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(typeof savedShipping.payload.shipping_option_id, 'string');
  assert.equal(savedShipping.payload.amount_returned, false);
  assert.equal(savedShipping.payload.payment_executed, false);
  assert.equal(savedShipping.payload.live_email_sent, false);
  assert.equal(savedShipping.payload.idempotent, false);
  assert.equal('amount_cents' in savedShipping.payload, false);
  assert.equal(JSON.stringify(savedShipping.payload).includes('content_hash'), false);
  const shippingReplay = await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: shippingBody
  });
  assert.equal(shippingReplay.response.status, 200);
  assert.equal(shippingReplay.payload.shipping_option_id, savedShipping.payload.shipping_option_id);
  assert.equal(shippingReplay.payload.amount_returned, false);
  assert.equal(shippingReplay.payload.idempotent, true);
  assert.equal('amount_cents' in shippingReplay.payload, false);
  assert.equal((await call(env, '/api/app/orders/shipping-options', {
    method: 'POST',
    token: ownerToken,
    body: {...shippingBody, label: 'Parcel rush'}
  })).response.status, 409);
  const taxBody = {
    request_id: 'http-tax-prof-0001',
    region_code: 'US-PA',
    rate_bps: 600
  };
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: buyer.token,
    body: taxBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, request_id: 'http-tax-prof-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, request_id: 'http-tax-prof-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, photo: 'form.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, request_id: 'http-tax-prof-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, request_id: 'http-tax-prof-neg', rate_bps: -1}
  })).response.status, 400);
  const savedTax = await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: taxBody
  });
  assert.equal(savedTax.response.status, 201);
  assert.equal(savedTax.payload.region_code, 'US-PA');
  assert.equal(savedTax.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(typeof savedTax.payload.tax_profile_id, 'string');
  assert.equal(savedTax.payload.rate_returned, false);
  assert.equal(savedTax.payload.payment_executed, false);
  assert.equal(savedTax.payload.live_email_sent, false);
  assert.equal(savedTax.payload.idempotent, false);
  assert.equal('rate_bps' in savedTax.payload, false);
  assert.equal(JSON.stringify(savedTax.payload).includes('content_hash'), false);
  const taxReplay = await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: taxBody
  });
  assert.equal(taxReplay.response.status, 200);
  assert.equal(taxReplay.payload.tax_profile_id, savedTax.payload.tax_profile_id);
  assert.equal(taxReplay.payload.rate_returned, false);
  assert.equal(taxReplay.payload.idempotent, true);
  assert.equal('rate_bps' in taxReplay.payload, false);
  assert.equal((await call(env, '/api/app/orders/tax-profiles', {
    method: 'POST',
    token: ownerToken,
    body: {...taxBody, rate_bps: 700}
  })).response.status, 409);
  const contextBody = {
    request_id: 'http-cctx-0001',
    cart_capability_digest: 'c'.repeat(64),
    shipping_option_id: shippingOption.shipping_option_id,
    tax_profile_id: taxProfile.tax_profile_id,
    merchandise_cents: 0
  };
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: buyer.token,
    body: contextBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-miss-ship', shipping_option_id: 'cshipopt-missing-00000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-miss-tax', tax_profile_id: 'ctax-missing-000000000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, photo: 'cart.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, request_id: 'http-cctx-neg', merchandise_cents: -1}
  })).response.status, 400);
  const openedContext = await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: contextBody
  });
  assert.equal(openedContext.response.status, 201);
  assert.equal(typeof openedContext.payload.checkout_context_id, 'string');
  assert.equal(openedContext.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(openedContext.payload.status, 'OPEN');
  assert.equal(openedContext.payload.payment_executed, false);
  assert.equal(openedContext.payload.cents_returned, false);
  assert.equal(openedContext.payload.live_email_sent, false);
  assert.equal(openedContext.payload.idempotent, false);
  assert.equal('merchandise_cents' in openedContext.payload, false);
  assert.equal('shipping_cents' in openedContext.payload, false);
  assert.equal('tax_cents' in openedContext.payload, false);
  assert.equal('grand_total_cents' in openedContext.payload, false);
  assert.equal('monetary_execution_allowed' in openedContext.payload, false);
  assert.equal(JSON.stringify(openedContext.payload).includes('content_hash'), false);
  const contextReplay = await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: contextBody
  });
  assert.equal(contextReplay.response.status, 200);
  assert.equal(contextReplay.payload.checkout_context_id, openedContext.payload.checkout_context_id);
  assert.equal(contextReplay.payload.status, 'OPEN');
  assert.equal(contextReplay.payload.payment_executed, false);
  assert.equal(contextReplay.payload.cents_returned, false);
  assert.equal(contextReplay.payload.idempotent, true);
  assert.equal('grand_total_cents' in contextReplay.payload, false);
  assert.equal((await call(env, '/api/app/orders/checkout-contexts', {
    method: 'POST',
    token: ownerToken,
    body: {...contextBody, merchandise_cents: 100}
  })).response.status, 409);
  const queueReservation = await reserveMtoCapacity(env.DB, {
    requestId: 'http-queue-rsv-0001',
    membershipId: delayMembership,
    materialPoolId: pool.material_pool_id,
    capacitySlotId: slot.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, ownerActor);
  const queued = await call(env, '/api/app/orders/queue', {token: buyer.token});
  assert.equal(queued.response.status, 200);
  assert.equal(queued.payload.payment_executed, false);
  assert.equal(queued.payload.items.some((item) => item.reservation_id === queueReservation.reservation_id), true);
  assert.equal('material_units' in queued.payload.items[0], false);
  assert.equal((await call(env, '/api/app/orders/queue?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/queue/release', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-queue-buyer', reservation_id: queueReservation.reservation_id}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/queue/release', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-queue-pay', reservation_id: queueReservation.reservation_id, money_moved: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/queue/release', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-queue-hebr',
      reservation_id: queueReservation.reservation_id,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const released = await call(env, '/api/app/orders/queue/release', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-queue-rel-0001', reservation_id: queueReservation.reservation_id}
  });
  assert.equal(released.response.status, 201);
  assert.equal(released.payload.status, 'RELEASED');
  assert.equal(released.payload.money_moved, false);
  assert.equal(released.payload.payment_executed, false);
  assert.equal('material_units' in released.payload, false);
  const queueDetail = await call(
    env,
    `/api/app/orders/queue/item?reservation_id=${queueReservation.reservation_id}`,
    {token: buyer.token}
  );
  assert.equal(queueDetail.response.status, 200);
  assert.equal(queueDetail.payload.status, 'RELEASED');
  assert.equal((await call(env, '/api/app/orders/queue', {token: maker.token})).response.status, 403);
  const expireReservation = await reserveMtoCapacity(env.DB, {
    requestId: 'http-expire-rsv-001',
    membershipId: delayMembership,
    materialPoolId: pool.material_pool_id,
    capacitySlotId: slot.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, ownerActor);
  assert.equal((await call(env, '/api/app/orders/queue/expire', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-expire-buyer', reservation_id: expireReservation.reservation_id}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/queue/expire', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-expire-early', reservation_id: expireReservation.reservation_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/queue/expire', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-expire-hebr',
      reservation_id: expireReservation.reservation_id,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/queue/expire', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-expire-pay', reservation_id: expireReservation.reservation_id, money_moved: true}
  })).response.status, 400);
  sqlite.prepare('UPDATE commerce_mto_reservations SET expires_at=1 WHERE id=?').run(expireReservation.reservation_id);
  const expired = await call(env, '/api/app/orders/queue/expire', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-expire-0001', reservation_id: expireReservation.reservation_id}
  });
  assert.equal(expired.response.status, 201);
  assert.equal(expired.payload.status, 'EXPIRED');
  assert.equal(expired.payload.hold_released, true);
  assert.equal(expired.payload.money_moved, false);
  assert.equal(expired.payload.payment_executed, false);
  assert.equal('material_units' in expired.payload, false);
  const expiredDetail = await call(
    env,
    `/api/app/orders/queue/item?reservation_id=${expireReservation.reservation_id}`,
    {token: buyer.token}
  );
  assert.equal(expiredDetail.payload.status, 'EXPIRED');
  const materials = await call(env, '/api/app/orders/materials', {token: buyer.token});
  assert.equal(materials.response.status, 200);
  assert.equal(materials.payload.counts_hidden, true);
  assert.equal(materials.payload.items.some((item) => item.material_code === 'oak-bead'), true);
  assert.equal('on_hand_units' in materials.payload.items[0], false);
  assert.equal('reserved_units' in materials.payload.items[0], false);
  assert.equal((await call(env, '/api/app/orders/materials?foo=1', {token: buyer.token})).response.status, 404);
  const materialDetail = await call(env, '/api/app/orders/material?material_code=oak-bead', {token: buyer.token});
  assert.equal(materialDetail.response.status, 200);
  assert.equal(materialDetail.payload.material_code, 'oak-bead');
  assert.equal(materialDetail.payload.counts_hidden, true);
  assert.equal((await call(env, '/api/app/orders/material?material_code=missing-code', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/materials', {token: maker.token})).response.status, 403);
  const materialBody = {
    request_id: 'http-material-pool-0001',
    material_code: 'http-oak',
    on_hand_units: 4
  };
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: buyer.token,
    body: materialBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, request_id: 'http-material-pool-bad', material_code: ' '}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, request_id: 'http-material-pool-neg', on_hand_units: -1}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, request_id: 'http-material-pool-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, request_id: 'http-material-pool-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, photo: 'oak.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, request_id: 'http-material-pool-mail', live_email_sent: true}
  })).response.status, 400);
  const savedMaterial = await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: materialBody
  });
  assert.equal(savedMaterial.response.status, 201);
  assert.equal(savedMaterial.payload.material_code, 'http-oak');
  assert.equal(savedMaterial.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedMaterial.payload.counts_hidden, true);
  assert.equal(savedMaterial.payload.catalog_published, false);
  assert.equal(savedMaterial.payload.payment_executed, false);
  assert.equal(savedMaterial.payload.live_email_sent, false);
  assert.equal(savedMaterial.payload.idempotent, false);
  assert.equal('on_hand_units' in savedMaterial.payload, false);
  assert.equal('reserved_units' in savedMaterial.payload, false);
  assert.equal('available_units' in savedMaterial.payload, false);
  assert.equal(JSON.stringify(savedMaterial.payload).includes('content_hash'), false);
  const materialReplay = await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: materialBody
  });
  assert.equal(materialReplay.response.status, 200);
  assert.equal(materialReplay.payload.material_pool_id, savedMaterial.payload.material_pool_id);
  assert.equal(materialReplay.payload.counts_hidden, true);
  assert.equal(materialReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/materials', {
    method: 'POST',
    token: ownerToken,
    body: {...materialBody, on_hand_units: 5}
  })).response.status, 409);
  const materialsAfter = await call(env, '/api/app/orders/materials', {token: buyer.token});
  assert.equal(materialsAfter.payload.items.some((item) => item.material_code === 'http-oak'), true);
  assert.equal('on_hand_units' in materialsAfter.payload.items[0], false);
  const workDates = await call(env, '/api/app/orders/work-dates', {token: buyer.token});
  assert.equal(workDates.response.status, 200);
  assert.equal(workDates.payload.counts_hidden, true);
  assert.equal(workDates.payload.items.some((item) => item.work_date === '2026-12-20'), true);
  assert.equal('capacity_units' in workDates.payload.items[0], false);
  assert.equal('reserved_units' in workDates.payload.items[0], false);
  assert.equal((await call(env, '/api/app/orders/work-dates?foo=1', {token: buyer.token})).response.status, 404);
  const workDate = await call(env, '/api/app/orders/work-date?work_date=2026-12-20', {token: buyer.token});
  assert.equal(workDate.response.status, 200);
  assert.equal(workDate.payload.work_date, '2026-12-20');
  assert.equal(workDate.payload.counts_hidden, true);
  assert.equal((await call(env, '/api/app/orders/work-date?work_date=1999-01-01', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/work-dates', {token: maker.token})).response.status, 403);
  const workCapacityBody = {
    request_id: 'http-capacity-slot-0001',
    work_date: '2026-12-21',
    capacity_units: 3
  };
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: buyer.token,
    body: workCapacityBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, request_id: 'http-capacity-slot-bad', work_date: '12/21/2026'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, request_id: 'http-capacity-slot-zero', capacity_units: 0}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, request_id: 'http-capacity-slot-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, request_id: 'http-capacity-slot-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, photo: 'bench.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, request_id: 'http-capacity-slot-mail', live_email_sent: true}
  })).response.status, 400);
  const savedWorkCapacity = await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: workCapacityBody
  });
  assert.equal(savedWorkCapacity.response.status, 201);
  assert.equal(savedWorkCapacity.payload.work_date, '2026-12-21');
  assert.equal(savedWorkCapacity.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedWorkCapacity.payload.counts_hidden, true);
  assert.equal(savedWorkCapacity.payload.catalog_published, false);
  assert.equal(savedWorkCapacity.payload.payment_executed, false);
  assert.equal(savedWorkCapacity.payload.live_email_sent, false);
  assert.equal(savedWorkCapacity.payload.idempotent, false);
  assert.equal('capacity_units' in savedWorkCapacity.payload, false);
  assert.equal('reserved_units' in savedWorkCapacity.payload, false);
  assert.equal('available_units' in savedWorkCapacity.payload, false);
  assert.equal(JSON.stringify(savedWorkCapacity.payload).includes('content_hash'), false);
  const workCapacityReplay = await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: workCapacityBody
  });
  assert.equal(workCapacityReplay.response.status, 200);
  assert.equal(workCapacityReplay.payload.capacity_slot_id, savedWorkCapacity.payload.capacity_slot_id);
  assert.equal(workCapacityReplay.payload.counts_hidden, true);
  assert.equal(workCapacityReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/work-dates', {
    method: 'POST',
    token: ownerToken,
    body: {...workCapacityBody, capacity_units: 4}
  })).response.status, 409);
  const workDatesAfter = await call(env, '/api/app/orders/work-dates', {token: buyer.token});
  const addedWorkDate = workDatesAfter.payload.items.find((item) => item.work_date === '2026-12-21');
  assert.equal(addedWorkDate.work_date, '2026-12-21');
  assert.equal('capacity_units' in addedWorkDate, false);
  assert.equal('reserved_units' in addedWorkDate, false);
  const stockedMembership = seedPublishedCatholic(sqlite, 'hold-stock');
  await setMembershipStockPolicy(env.DB, {
    requestId: 'http-hold-policy-01',
    membershipId: stockedMembership,
    stockPolicy: 'STOCKED'
  }, ownerActor);
  const holdBody = {
    request_id: 'http-hold-0001',
    membership_id: delayMembership,
    material_pool_id: savedMaterial.payload.material_pool_id,
    capacity_slot_id: savedWorkCapacity.payload.capacity_slot_id,
    material_units: 1,
    capacity_units: 1
  };
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: buyer.token,
    body: holdBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-short', membership_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-missing', membership_id: 'http-mem-missing'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-stocked', membership_id: stockedMembership}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-zero', material_units: 0}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, photo: 'bench.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-material', material_units: 5}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, request_id: 'http-hold-capacity', capacity_units: 4}
  })).response.status, 409);
  const savedHold = await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: holdBody
  });
  assert.equal(savedHold.response.status, 201);
  assert.equal(savedHold.payload.promise_date, '2026-12-21');
  assert.equal(savedHold.payload.status, 'ACTIVE');
  assert.equal(savedHold.payload.estimate_kind, 'MANUFACTURING_ESTIMATE');
  assert.equal(savedHold.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedHold.payload.counts_hidden, true);
  assert.equal(savedHold.payload.catalog_published, false);
  assert.equal(savedHold.payload.payment_executed, false);
  assert.equal(savedHold.payload.live_email_sent, false);
  assert.equal(savedHold.payload.idempotent, false);
  assert.equal('material_units' in savedHold.payload, false);
  assert.equal('capacity_units' in savedHold.payload, false);
  assert.equal(JSON.stringify(savedHold.payload).includes('content_hash'), false);
  const holdReplay = await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: holdBody
  });
  assert.equal(holdReplay.response.status, 200);
  assert.equal(holdReplay.payload.reservation_id, savedHold.payload.reservation_id);
  assert.equal(holdReplay.payload.counts_hidden, true);
  assert.equal(holdReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/holds', {
    method: 'POST',
    token: ownerToken,
    body: {...holdBody, material_units: 2}
  })).response.status, 409);
  const heldQueue = await call(env, '/api/app/orders/queue', {token: buyer.token});
  const addedHold = heldQueue.payload.items.find((item) => item.reservation_id === savedHold.payload.reservation_id);
  assert.equal(addedHold.promise_date, '2026-12-21');
  assert.equal(addedHold.status, 'ACTIVE');
  assert.equal('material_units' in addedHold, false);
  assert.equal('capacity_units' in addedHold, false);
  const policyMembership = seedPublishedCatholic(sqlite, 'policy');
  const policyMtoMembership = seedPublishedCatholic(sqlite, 'policy-mto');
  const policyBody = {
    request_id: 'http-stock-policy-01',
    membership_id: policyMembership,
    stock_policy: 'STOCKED'
  };
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: buyer.token,
    body: policyBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/stock-policies?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: policyBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-short', membership_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-miss', membership_id: 'http-mem-absent'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-pub', stock_policy: 'PUBLISHED'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-days', stock_policy: 'MADE_TO_ORDER'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-long', stock_policy: 'MADE_TO_ORDER', lead_time_days_estimate: 400}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, photo: 'bench.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, request_id: 'http-stock-policy-mail', live_email_sent: true}
  })).response.status, 400);
  const savedPolicy = await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: policyBody
  });
  assert.equal(savedPolicy.response.status, 201);
  assert.equal(savedPolicy.payload.membership_id, policyMembership);
  assert.equal(savedPolicy.payload.stock_policy, 'STOCKED');
  assert.equal(savedPolicy.payload.lead_time_days_estimate, null);
  assert.equal(savedPolicy.payload.estimate_kind, 'NOT_APPLICABLE');
  assert.equal(savedPolicy.payload.guaranteed, false);
  assert.equal(savedPolicy.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedPolicy.payload.counts_hidden, true);
  assert.equal(savedPolicy.payload.catalog_published, false);
  assert.equal(savedPolicy.payload.payment_executed, false);
  assert.equal(savedPolicy.payload.live_email_sent, false);
  assert.equal(savedPolicy.payload.shipment_created, false);
  assert.equal(savedPolicy.payload.idempotent, false);
  assert.equal(JSON.stringify(savedPolicy.payload).includes('content_hash'), false);
  const policyReplay = await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: policyBody
  });
  assert.equal(policyReplay.response.status, 200);
  assert.equal(policyReplay.payload.membership_id, policyMembership);
  assert.equal(policyReplay.payload.stock_policy, 'STOCKED');
  assert.equal(policyReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {...policyBody, stock_policy: 'QUOTE_REQUIRED'}
  })).response.status, 409);
  const listedPolicy = await call(env, '/api/app/orders/lead-times', {token: buyer.token});
  const addedPolicy = listedPolicy.payload.items.find((item) => item.membership_id === policyMembership);
  assert.equal(addedPolicy.stock_policy, 'STOCKED');
  assert.equal(addedPolicy.estimate_kind, 'NOT_APPLICABLE');
  assert.equal(addedPolicy.guaranteed, false);
  assert.equal(addedPolicy.shipment_created, false);
  const savedPolicyMto = await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-stock-policy-mto',
      membership_id: policyMtoMembership,
      stock_policy: 'MADE_TO_ORDER',
      lead_time_days_estimate: 21
    }
  });
  assert.equal(savedPolicyMto.response.status, 201);
  assert.equal(savedPolicyMto.payload.stock_policy, 'MADE_TO_ORDER');
  assert.equal(savedPolicyMto.payload.lead_time_days_estimate, 21);
  assert.equal(savedPolicyMto.payload.estimate_kind, 'MANUFACTURING_ESTIMATE');
  assert.equal(savedPolicyMto.payload.guaranteed, false);
  assert.equal(savedPolicyMto.payload.catalog_published, false);
  assert.equal(savedPolicyMto.payload.payment_executed, false);
  const policyQuoteMembership = seedPublishedCatholic(sqlite, 'policy-quote');
  const savedPolicyQuote = await call(env, '/api/app/orders/stock-policies', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-stock-policy-quote',
      membership_id: policyQuoteMembership,
      stock_policy: 'QUOTE_REQUIRED'
    }
  });
  assert.equal(savedPolicyQuote.response.status, 201);
  assert.equal(savedPolicyQuote.payload.stock_policy, 'QUOTE_REQUIRED');
  assert.equal(savedPolicyQuote.payload.lead_time_days_estimate, null);
  assert.equal(savedPolicyQuote.payload.estimate_kind, 'NOT_APPLICABLE');
  assert.equal(savedPolicyQuote.payload.catalog_published, false);
  assert.equal(savedPolicyQuote.payload.shipment_created, false);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-target-buyer', artifact_id: 'http-artifact-target-0001', catholic_target: true}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-target-hebr',
      artifact_id: 'http-artifact-target-0001',
      catholic_target: true,
      hebrew_target: true
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-target-infer',
      artifact_id: 'http-artifact-target-0001',
      catholic_target: true,
      infer_faith_from_artisan: true
    }
  })).response.status, 409);
  const savedTarget = await call(env, '/api/app/orders/boundaries/publication-target', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-target-0001', artifact_id: 'http-artifact-target-0001', catholic_target: true}
  });
  assert.equal(savedTarget.response.status, 201);
  assert.equal(savedTarget.payload.catholic_target, true);
  assert.equal(savedTarget.payload.hebrew_target, false);
  assert.equal(savedTarget.payload.catholic_approval_state, 'PENDING');
  assert.equal(savedTarget.payload.faith_inferred, false);
  assert.equal(savedTarget.payload.listing_published, false);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-0001&artifact_id=http-artifact-target-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readTarget = await call(env, '/api/app/orders/boundaries/publication-target?request_id=http-target-0001', {token: ownerToken});
  assert.equal(readTarget.response.status, 200);
  assert.equal(readTarget.payload.found, true);
  assert.equal(readTarget.payload.catholic_target, true);
  assert.equal(readTarget.payload.hebrew_target, false);
  assert.equal(readTarget.payload.catholic_approval_state, 'PENDING');
  assert.equal(readTarget.payload.faith_inferred, false);
  assert.equal(readTarget.payload.listing_published, false);
  assert.equal(readTarget.payload.catalog_published, false);
  assert.equal(readTarget.payload.payment_executed, false);
  assert.equal(readTarget.payload.theology_decided, false);
  assert.equal(JSON.stringify(readTarget.payload).includes('http-artifact-target-0001'), false);
  assert.equal(JSON.stringify(readTarget.payload).includes('artifact_id'), false);
  assert.equal(JSON.stringify(readTarget.payload).includes('content_hash'), false);
  sqlite.prepare(`INSERT INTO commerce_artisan_publication_targets(
    id,artifact_id,catholic_target,hebrew_target,catholic_approval_state,hebrew_approval_state,content_hash
  ) VALUES('http-he-target','http-artifact-hebrew-0001',0,1,'NONE','PENDING',?)`).run('e'.repeat(64));
  const targets = await call(env, '/api/app/orders/boundaries/publication-targets', {token: buyer.token});
  assert.equal(targets.response.status, 200);
  assert.equal(targets.payload.items.some((item) => item.artifact_id === 'http-artifact-target-0001'), true);
  assert.equal(targets.payload.items.some((item) => item.artifact_id === 'http-artifact-hebrew-0001'), false);
  const targetDetail = await call(
    env,
    '/api/app/orders/boundaries/publication-target?artifact_id=http-artifact-target-0001',
    {token: buyer.token}
  );
  assert.equal(targetDetail.response.status, 200);
  assert.equal(targetDetail.payload.hebrew_target, false);
  assert.equal((await call(
    env,
    '/api/app/orders/boundaries/publication-target?artifact_id=http-artifact-hebrew-0001',
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/boundaries/publication-targets?foo=1', {token: buyer.token})).response.status, 404);
  const ownerSubject = sqlite.prepare(`SELECT account_subject FROM member_accounts WHERE handle='sandbox-owner'`).get().account_subject;
  const buyerSubject = sqlite.prepare(`SELECT account_subject FROM member_accounts WHERE handle='http-buyer'`).get().account_subject;
  await seedCatholicCustomerOrder(env.DB, {
    requestId: 'http-return-seed-0001',
    orderRef: 'HTTP-ORDER-0001',
    customerSubject: buyerSubject,
    currency: 'USD',
    financialState: 'PENDING',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 1000,
    shippingCents: 0,
    taxCents: 0,
    totalCents: 1000,
    lines: [{title: 'HTTP print', configuration_label: 'Plain', seller_display_name: 'Studio', quantity: 1, line_total_cents: 1000}]
  }, {subject: ownerSubject, ownerSubject});
  const requestedReview = await requestCatholicReturnReview(env.DB, {
    requestId: 'http-return-req-0001',
    orderRef: 'HTTP-ORDER-0001',
    expectedVersion: 1,
    resolution: 'RETURN_REVIEW',
    details: 'Please review this Catholic order.'
  }, {subject: buyerSubject});
  assert.equal((await call(env, '/api/app/orders/return-reviews', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/return-reviews/decision', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-return-buyer', review_id: requestedReview.review_id, decision: 'APPROVED'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/return-reviews/decision', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-return-refund',
      review_id: requestedReview.review_id,
      decision: 'APPROVED',
      execute_refund: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/return-reviews/decision', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-return-mail',
      review_id: requestedReview.review_id,
      decision: 'APPROVED',
      live_email_sent: true
    }
  })).response.status, 400);
  const decidedReview = await call(env, '/api/app/orders/return-reviews/decision', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-return-decide-0001',
      review_id: requestedReview.review_id,
      decision: 'NEEDS_INFORMATION',
      decision_note: 'Human review recorded.'
    }
  });
  assert.equal(decidedReview.response.status, 201);
  assert.equal(decidedReview.payload.state, 'NEEDS_INFORMATION');
  assert.equal(decidedReview.payload.live_refund_executed, false);
  assert.equal(decidedReview.payload.live_email_sent, false);
  assert.equal('total_cents' in decidedReview.payload, false);
  const reviewQueue = await call(env, '/api/app/orders/return-reviews', {token: ownerToken});
  assert.equal(reviewQueue.response.status, 200);
  assert.equal(reviewQueue.payload.items[0].state, 'NEEDS_INFORMATION');
  assert.equal(reviewQueue.payload.live_refund_executed, false);
  assert.equal((await call(env, '/api/app/orders/return-reviews?foo=1', {token: ownerToken})).response.status, 404);
  const openedCase = await call(env, '/api/app/orders/support-cases', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-support-open-0001',
      order_ref: 'HTTP-ORDER-0001',
      subject_summary: 'Question about the order',
      body_summary: 'Please look at this in the app.'
    }
  });
  assert.equal(openedCase.response.status, 201);
  assert.equal(openedCase.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/orders/support-cases', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/resolve', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-support-buyer', case_id: openedCase.payload.case_id, resolution_note: 'Buyer cannot resolve'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-support-mail',
      case_id: openedCase.payload.case_id,
      resolution_note: 'Do not email',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-support-hebr',
      case_id: openedCase.payload.case_id,
      resolution_note: 'Hebrew stays closed',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const staffNoteBody = {
    request_id: 'http-staff-note-0001',
    case_id: openedCase.payload.case_id,
    body_summary: 'Staff note in the app.'
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    token: buyer.token,
    body: {...staffNoteBody, request_id: 'http-staff-note-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    token: ownerToken,
    body: {...staffNoteBody, request_id: 'http-staff-note-hebr1', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    token: ownerToken,
    body: {...staffNoteBody, request_id: 'http-staff-note-mail1', live_email_sent: true}
  })).response.status, 400);
  const staffNote = await call(env, '/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    token: ownerToken,
    body: staffNoteBody
  });
  assert.equal(staffNote.response.status, 201);
  assert.equal(staffNote.payload.author_role, 'STAFF');
  assert.equal(staffNote.payload.live_email_sent, false);
  assert.equal(staffNote.payload.live_refund_executed, false);
  assert.equal(staffNote.payload.payment_executed, false);
  assert.equal(JSON.stringify(staffNote.payload).includes('price'), false);
  const staffNoteReplay = await call(env, '/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    token: ownerToken,
    body: staffNoteBody
  });
  assert.equal(staffNoteReplay.response.status, 200);
  assert.equal(staffNoteReplay.payload.idempotent, true);
  const ownerCaseBody = {
    request_id: 'http-owner-case-0001',
    order_ref: 'HTTP-ORDER-OPEN1',
    subject_summary: 'Owner opened case'
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: buyer.token,
    body: ownerCaseBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerCaseBody, request_id: 'http-owner-case-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerCaseBody, request_id: 'http-owner-case-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerCaseBody, customer_message: 'A customer wrote this'}
  })).response.status, 400);
  const ownerCase = await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: ownerCaseBody
  });
  assert.equal(ownerCase.response.status, 201);
  assert.equal(ownerCase.payload.status, 'OPEN');
  assert.equal(ownerCase.payload.order_ref, 'HTTP-ORDER-OPEN1');
  assert.equal(ownerCase.payload.faith_scope, 'CATHOLIC');
  assert.equal(ownerCase.payload.customer_message_added, false);
  assert.equal(ownerCase.payload.live_email_sent, false);
  assert.equal(ownerCase.payload.live_refund_executed, false);
  assert.equal(ownerCase.payload.idempotent, false);
  assert.equal(JSON.stringify(ownerCase.payload).includes('price'), false);
  assert.equal(JSON.stringify(ownerCase.payload).includes('content_hash'), false);
  const ownerCaseReplay = await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: ownerCaseBody
  });
  assert.equal(ownerCaseReplay.response.status, 200);
  assert.equal(ownerCaseReplay.payload.case_id, ownerCase.payload.case_id);
  assert.equal(ownerCaseReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/support-cases/open', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerCaseBody, subject_summary: 'A different subject'}
  })).response.status, 409);
  const resolvedCase = await call(env, '/api/app/orders/support-cases/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-support-resolve-0001',
      case_id: openedCase.payload.case_id,
      resolution_note: 'Resolved in the app.'
    }
  });
  assert.equal(resolvedCase.response.status, 201);
  assert.equal(resolvedCase.payload.status, 'RESOLVED');
  assert.equal(resolvedCase.payload.live_email_sent, false);
  assert.equal(resolvedCase.payload.live_refund_executed, false);
  const supportQueue = await call(env, '/api/app/orders/support-cases', {token: ownerToken});
  assert.equal(supportQueue.response.status, 200);
  assert.equal(supportQueue.payload.items.some((item) => item.case_id === openedCase.payload.case_id && item.status === 'RESOLVED'), true);
  const supportDetail = await call(
    env,
    `/api/app/orders/support-cases/item?case_id=${openedCase.payload.case_id}`,
    {token: ownerToken}
  );
  assert.equal(supportDetail.response.status, 200);
  assert.equal(supportDetail.payload.messages.length, 2);
  assert.equal(supportDetail.payload.messages.some((message) => message.author_role === 'STAFF'), true);
  assert.equal((await call(env, '/api/app/orders/support-cases?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-support-again',
      case_id: openedCase.payload.case_id,
      resolution_note: 'Already closed.'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/orders/staff', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-staff-buyer', order_ref: 'HTTP-ORDER-0001', expected_version: 1, fulfillment_state: 'SHIPPED'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-staff-mail',
      order_ref: 'HTTP-ORDER-0001',
      expected_version: 1,
      fulfillment_state: 'SHIPPED',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-staff-hebr',
      order_ref: 'HTTP-ORDER-0001',
      expected_version: 1,
      fulfillment_state: 'SHIPPED',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-staff-move',
      order_ref: 'HTTP-ORDER-0001',
      expected_version: 1,
      fulfillment_state: 'SHIPPED',
      storefront_moved: true
    }
  })).response.status, 400);
  const shipped = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-staff-ship-0001',
      order_ref: 'HTTP-ORDER-0001',
      expected_version: 1,
      fulfillment_state: 'SHIPPED',
      note: 'Packed in the app.',
      staff_role: 'OWNER'
    }
  });
  assert.equal(shipped.response.status, 201);
  assert.equal(shipped.payload.fulfillment_state, 'SHIPPED');
  assert.equal(shipped.payload.version, 2);
  assert.equal(shipped.payload.live_email_sent, false);
  assert.equal(shipped.payload.storefront_moved, false);
  assert.equal('total_cents' in shipped.payload, false);
  const staffList = await call(env, '/api/app/orders/staff', {token: ownerToken});
  assert.equal(staffList.response.status, 200);
  assert.equal(staffList.payload.items.some((item) => item.order_reference === 'HTTP-ORDER-0001' && item.fulfillment_state === 'SHIPPED'), true);
  assert.equal('total_cents' in staffList.payload.items[0], false);
  const staffAudit = await call(env, '/api/app/orders/staff/audit?order_ref=HTTP-ORDER-0001', {token: ownerToken});
  assert.equal(staffAudit.response.status, 200);
  assert.equal(staffAudit.payload.items.some((item) => item.to_fulfillment === 'SHIPPED'), true);
  assert.equal((await call(env, '/api/app/orders/staff?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-export-buyer', staff_role: 'OWNER'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-export-mail', staff_role: 'OWNER', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-export-hebr', staff_role: 'OWNER', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  const exported = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-export-0001', staff_role: 'OWNER'}
  });
  assert.equal(exported.response.status, 201);
  assert.equal(exported.payload.live_email_sent, false);
  assert.equal(exported.payload.live_refund_executed, false);
  assert.equal(exported.payload.hebrew_orders_invented, false);
  assert.equal(exported.payload.items.some((item) => item.order_reference === 'HTTP-ORDER-0001' && item.fulfillment_state === 'SHIPPED'), true);
  assert.equal(JSON.stringify(exported.payload).includes('total_cents'), false);
  assert.equal(JSON.stringify(exported.payload).includes('USD'), false);
  const exportReplay = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-export-0001', staff_role: 'OWNER'}
  });
  assert.equal(exportReplay.response.status, 200);
  assert.equal(exportReplay.payload.idempotent, true);
  const trackingNumber = 'USPS1A2B3C4D';
  assert.equal((await call(env, '/api/app/orders/shipments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ship-buyer',
      order_ref: 'HTTP-ORDER-0001',
      carrier_code: 'USPS',
      tracking_reference: trackingNumber
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ship-live',
      order_ref: 'HTTP-ORDER-0001',
      carrier_code: 'USPS',
      tracking_reference: trackingNumber,
      live_carrier_tracking: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ship-invent',
      order_ref: 'HTTP-ORDER-0001',
      carrier_code: 'USPS',
      tracking_reference: 'PENDING'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ship-hebr',
      order_ref: 'HTTP-ORDER-0001',
      carrier_code: 'USPS',
      tracking_reference: trackingNumber,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const recordedShipment = await call(env, '/api/app/orders/shipments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ship-0001',
      order_ref: 'HTTP-ORDER-0001',
      carrier_code: 'USPS',
      tracking_reference: trackingNumber
    }
  });
  assert.equal(recordedShipment.response.status, 201);
  assert.equal(recordedShipment.payload.status, 'CREATED');
  assert.equal(recordedShipment.payload.tracking_reference_masked, '••••3C4D');
  assert.equal(recordedShipment.payload.live_carrier_tracking, false);
  assert.equal(recordedShipment.payload.carrier_api_called, false);
  assert.equal(JSON.stringify(recordedShipment.payload).includes(trackingNumber), false);
  const buyerShipment = await call(env, '/api/app/orders/shipment?order_ref=HTTP-ORDER-0001', {token: buyer.token});
  assert.equal(buyerShipment.response.status, 200);
  assert.equal(buyerShipment.payload.tracking_reference_masked, '••••3C4D');
  assert.equal(JSON.stringify(buyerShipment.payload).includes(trackingNumber), false);
  assert.equal((await call(env, '/api/app/orders/shipments?order_ref=HTTP-ORDER-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipments?order_ref=HTTP-ORDER-0001&storefront_key=HEBREW_JEWISH', {
    token: ownerToken
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipments?order_ref=HTTP-ORDER-0001&foo=1', {token: ownerToken})).response.status, 404);
  const shipmentList = await call(env, '/api/app/orders/shipments?order_ref=HTTP-ORDER-0001', {token: ownerToken});
  assert.equal(shipmentList.response.status, 200);
  assert.equal(shipmentList.payload.items[0].tracking_reference_masked, '••••3C4D');
  assert.equal(shipmentList.payload.carrier_api_called, false);
  assert.equal(shipmentList.payload.live_carrier_tracking, false);
  assert.equal(shipmentList.payload.payment_executed, false);
  assert.equal(JSON.stringify(shipmentList.payload).includes(trackingNumber), false);
  const shipmentMessageBody = {
    request_id: 'http-ship-msg-0001',
    case_id: openedCase.payload.case_id,
    order_ref: 'HTTP-ORDER-0001',
    tracking_reference: trackingNumber,
    body_summary: 'Please keep this in the app.'
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: buyer.token,
    body: shipmentMessageBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: shipmentMessageBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-short', case_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-track', tracking_reference: 'MISSING-TRACK'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-miss', case_id: 'http-case-missing'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-empty', body_summary: ''}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-refund', live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, request_id: 'http-ship-msg-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedShipmentMessage = await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: shipmentMessageBody
  });
  assert.equal(savedShipmentMessage.response.status, 201);
  assert.equal(savedShipmentMessage.payload.case_id, openedCase.payload.case_id);
  assert.equal(savedShipmentMessage.payload.author_role, 'CUSTOMER');
  assert.equal(savedShipmentMessage.payload.body_summary, 'Please keep this in the app.');
  assert.equal(savedShipmentMessage.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedShipmentMessage.payload.live_email_sent, false);
  assert.equal(savedShipmentMessage.payload.live_refund_executed, false);
  assert.equal(savedShipmentMessage.payload.payment_executed, false);
  assert.equal(savedShipmentMessage.payload.catalog_published, false);
  assert.equal(savedShipmentMessage.payload.idempotent, false);
  assert.equal(JSON.stringify(savedShipmentMessage.payload).includes(trackingNumber), false);
  assert.equal(JSON.stringify(savedShipmentMessage.payload).includes('content_hash'), false);
  const shipmentMessageReplay = await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: shipmentMessageBody
  });
  assert.equal(shipmentMessageReplay.response.status, 200);
  assert.equal(shipmentMessageReplay.payload.message_id, savedShipmentMessage.payload.message_id);
  assert.equal(shipmentMessageReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentMessageBody, body_summary: 'A different in-app note.'}
  })).response.status, 409);
  const shipmentCase = await call(
    env,
    `/api/app/orders/support-cases/item?case_id=${openedCase.payload.case_id}`,
    {token: ownerToken}
  );
  assert.equal(shipmentCase.response.status, 200);
  assert.equal(shipmentCase.payload.messages.some((item) => item.message_id === savedShipmentMessage.payload.message_id), true);
  assert.equal(shipmentCase.payload.live_email_sent, false);
  assert.equal(shipmentCase.payload.live_refund_executed, false);
  const shipmentOpenBody = {
    request_id: 'http-ship-case-0001',
    order_ref: 'HTTP-ORDER-0001',
    tracking_reference: trackingNumber,
    subject_summary: 'Where is the box'
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: buyer.token,
    body: shipmentOpenBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: shipmentOpenBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'http-ship-case-track', tracking_reference: 'MISSING-TRACK'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'http-ship-case-subj', subject_summary: 'Hi'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'http-ship-case-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'http-ship-case-refund', live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, request_id: 'http-ship-case-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedShipmentOpen = await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: shipmentOpenBody
  });
  assert.equal(savedShipmentOpen.response.status, 201);
  assert.equal(savedShipmentOpen.payload.order_ref, 'HTTP-ORDER-0001');
  assert.equal(savedShipmentOpen.payload.status, 'OPEN');
  assert.equal(savedShipmentOpen.payload.subject_summary, 'Where is the box');
  assert.equal(savedShipmentOpen.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedShipmentOpen.payload.live_email_sent, false);
  assert.equal(savedShipmentOpen.payload.live_refund_executed, false);
  assert.equal(savedShipmentOpen.payload.payment_executed, false);
  assert.equal(savedShipmentOpen.payload.catalog_published, false);
  assert.equal(savedShipmentOpen.payload.idempotent, false);
  assert.equal(JSON.stringify(savedShipmentOpen.payload).includes(trackingNumber), false);
  assert.equal(JSON.stringify(savedShipmentOpen.payload).includes('content_hash'), false);
  const shipmentOpenReplay = await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: shipmentOpenBody
  });
  assert.equal(shipmentOpenReplay.response.status, 200);
  assert.equal(shipmentOpenReplay.payload.case_id, savedShipmentOpen.payload.case_id);
  assert.equal(shipmentOpenReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentOpenBody, subject_summary: 'A different subject'}
  })).response.status, 409);
  const shipmentOpenList = await call(env, '/api/app/orders/support-cases', {token: ownerToken});
  const openedShipmentCase = shipmentOpenList.payload.items.find((item) => item.case_id === savedShipmentOpen.payload.case_id);
  assert.equal(openedShipmentCase.status, 'OPEN');
  assert.equal(openedShipmentCase.order_ref, 'HTTP-ORDER-0001');
  assert.equal(shipmentOpenList.payload.live_email_sent === true, false);
  const shipmentIntakeBody = {
    request_id: 'http-ship-intake-0001',
    order_ref: 'HTTP-ORDER-0001',
    tracking_reference: trackingNumber,
    subject_summary: 'Box has not arrived',
    body_summary: 'Please check the recorded shipment.'
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: buyer.token,
    body: shipmentIntakeBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: shipmentIntakeBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-track', tracking_reference: 'MISSING-TRACK'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-subj', subject_summary: 'Hi'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-empty', body_summary: ''}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-refund', live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, request_id: 'http-ship-intake-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedShipmentIntake = await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: shipmentIntakeBody
  });
  assert.equal(savedShipmentIntake.response.status, 201);
  assert.equal(savedShipmentIntake.payload.order_ref, 'HTTP-ORDER-0001');
  assert.equal(savedShipmentIntake.payload.status, 'OPEN');
  assert.equal(savedShipmentIntake.payload.operation_id, 'http-ship-intake-0001');
  assert.equal(savedShipmentIntake.payload.initial_message_received, true);
  assert.equal(savedShipmentIntake.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedShipmentIntake.payload.live_email_sent, false);
  assert.equal(savedShipmentIntake.payload.live_refund_executed, false);
  assert.equal(savedShipmentIntake.payload.payment_executed, false);
  assert.equal(savedShipmentIntake.payload.catalog_published, false);
  assert.equal(savedShipmentIntake.payload.idempotent, false);
  assert.equal(JSON.stringify(savedShipmentIntake.payload).includes(trackingNumber), false);
  assert.equal(JSON.stringify(savedShipmentIntake.payload).includes('content_hash'), false);
  const shipmentIntakeReplay = await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: shipmentIntakeBody
  });
  assert.equal(shipmentIntakeReplay.response.status, 200);
  assert.equal(shipmentIntakeReplay.payload.case_id, savedShipmentIntake.payload.case_id);
  assert.equal(shipmentIntakeReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentIntakeBody, body_summary: 'A different first message'}
  })).response.status, 409);
  const shipmentIntakeDetail = await call(env, `/api/app/orders/support-cases/item?case_id=${savedShipmentIntake.payload.case_id}`, {token: ownerToken});
  assert.equal(shipmentIntakeDetail.response.status, 200);
  assert.equal(shipmentIntakeDetail.payload.status, 'OPEN');
  assert.equal(shipmentIntakeDetail.payload.subject_summary, 'Box has not arrived');
  assert.equal(shipmentIntakeDetail.payload.messages.some((message) => message.body_summary === 'Please check the recorded shipment.'), true);
  assert.equal(JSON.stringify(shipmentIntakeDetail.payload).includes(trackingNumber), false);
  assert.equal(shipmentIntakeDetail.payload.live_email_sent, false);
  assert.equal(shipmentIntakeDetail.payload.live_refund_executed, false);
  const supportTracking = 'UPS9Z8Y7X6W54';
  const supportShipmentBody = {
    request_id: 'http-cship-0001',
    order_ref: 'HTTP-ORDER-0001',
    carrier_code: 'UPS',
    tracking_reference: supportTracking
  };
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: buyer.token,
    body: supportShipmentBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipment-records?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: supportShipmentBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-pending', tracking_reference: 'PENDING'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-carrier', carrier_code: '!'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-live', live_carrier_tracking: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-refund', live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, request_id: 'http-cship-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedSupportShipment = await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: supportShipmentBody
  });
  assert.equal(savedSupportShipment.response.status, 201);
  assert.equal(savedSupportShipment.payload.order_ref, 'HTTP-ORDER-0001');
  assert.equal(savedSupportShipment.payload.carrier_code, 'UPS');
  assert.equal(savedSupportShipment.payload.status, 'CREATED');
  assert.equal(savedSupportShipment.payload.tracking_reference_masked, '••••6W54');
  assert.equal(savedSupportShipment.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedSupportShipment.payload.carrier_api_called, false);
  assert.equal(savedSupportShipment.payload.live_carrier_tracking, false);
  assert.equal(savedSupportShipment.payload.live_email_sent, false);
  assert.equal(savedSupportShipment.payload.live_refund_executed, false);
  assert.equal(savedSupportShipment.payload.payment_executed, false);
  assert.equal(savedSupportShipment.payload.catalog_published, false);
  assert.equal(savedSupportShipment.payload.idempotent, false);
  assert.equal(JSON.stringify(savedSupportShipment.payload).includes(supportTracking), false);
  assert.equal(JSON.stringify(savedSupportShipment.payload).includes('content_hash'), false);
  const supportShipmentReplay = await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: supportShipmentBody
  });
  assert.equal(supportShipmentReplay.response.status, 200);
  assert.equal(supportShipmentReplay.payload.shipment_id, savedSupportShipment.payload.shipment_id);
  assert.equal(supportShipmentReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/orders/shipment-records', {
    method: 'POST',
    token: ownerToken,
    body: {...supportShipmentBody, carrier_code: 'FEDEX'}
  })).response.status, 409);
  const supportShipmentList = await call(env, '/api/app/orders/shipments?order_ref=HTTP-ORDER-0001', {token: ownerToken});
  const recordedSupportShipment = supportShipmentList.payload.items.find((item) => item.shipment_id === savedSupportShipment.payload.shipment_id);
  assert.equal(recordedSupportShipment.carrier_code, 'UPS');
  assert.equal(recordedSupportShipment.status, 'CREATED');
  assert.equal(recordedSupportShipment.tracking_reference_masked, '••••6W54');
  assert.equal(JSON.stringify(supportShipmentList.payload).includes(supportTracking), false);
  assert.equal(supportShipmentList.payload.carrier_api_called, false);
  assert.equal(supportShipmentList.payload.payment_executed, false);
  const shipmentStatusBody = {
    order_ref: 'HTTP-ORDER-0001',
    tracking_reference: supportTracking
  };
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: buyer.token,
    body: shipmentStatusBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipment-status?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: shipmentStatusBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, tracking_reference: 'AB'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, tracking_reference: 'PENDING'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, tracking_reference: 'MISSING-TRACK'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, live_carrier_tracking: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, carrier_api_called: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentStatusBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedShipmentStatus = await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: shipmentStatusBody
  });
  assert.equal(savedShipmentStatus.response.status, 200);
  assert.equal(savedShipmentStatus.payload.order_ref, 'HTTP-ORDER-0001');
  assert.equal(savedShipmentStatus.payload.carrier_code, 'UPS');
  assert.equal(savedShipmentStatus.payload.status, 'CREATED');
  assert.equal(savedShipmentStatus.payload.tracking_reference_masked, '••••6W54');
  assert.equal(savedShipmentStatus.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedShipmentStatus.payload.carrier_api_called, false);
  assert.equal(savedShipmentStatus.payload.live_carrier_tracking, false);
  assert.equal(savedShipmentStatus.payload.live_email_sent, false);
  assert.equal(savedShipmentStatus.payload.live_refund_executed, false);
  assert.equal(savedShipmentStatus.payload.payment_executed, false);
  assert.equal(savedShipmentStatus.payload.catalog_published, false);
  assert.equal(JSON.stringify(savedShipmentStatus.payload).includes(supportTracking), false);
  assert.equal(JSON.stringify(savedShipmentStatus.payload).includes('content_hash'), false);
  const earlierShipmentStatus = await call(env, '/api/app/orders/shipment-status', {
    method: 'POST',
    token: ownerToken,
    body: {order_ref: 'HTTP-ORDER-0001', tracking_reference: trackingNumber}
  });
  assert.equal(earlierShipmentStatus.response.status, 200);
  assert.equal(earlierShipmentStatus.payload.carrier_code, 'USPS');
  assert.equal(earlierShipmentStatus.payload.status, 'CREATED');
  assert.equal(earlierShipmentStatus.payload.tracking_reference_masked, '••••3C4D');
  assert.equal(earlierShipmentStatus.payload.carrier_api_called, false);
  assert.equal(JSON.stringify(earlierShipmentStatus.payload).includes(trackingNumber), false);
  const shipmentLookupBody = {
    case_id: savedShipmentIntake.payload.case_id,
    order_ref: 'HTTP-ORDER-0001',
    tracking_reference: trackingNumber
  };
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: buyer.token,
    body: shipmentLookupBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: shipmentLookupBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, case_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, tracking_reference: 'PENDING'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, tracking_reference: 'MISSING-TRACK'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, case_id: 'http-case-missing'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, live_carrier_tracking: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, live_refund_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: {...shipmentLookupBody, photo: 'bench.jpg'}
  })).response.status, 400);
  const savedShipmentLookup = await call(env, '/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    token: ownerToken,
    body: shipmentLookupBody
  });
  assert.equal(savedShipmentLookup.response.status, 200);
  assert.equal(savedShipmentLookup.payload.case_id, savedShipmentIntake.payload.case_id);
  assert.equal(savedShipmentLookup.payload.order_ref, 'HTTP-ORDER-0001');
  assert.equal(savedShipmentLookup.payload.status, 'OPEN');
  assert.equal(savedShipmentLookup.payload.subject_summary, 'Box has not arrived');
  assert.equal(savedShipmentLookup.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedShipmentLookup.payload.live_email_sent, false);
  assert.equal(savedShipmentLookup.payload.live_refund_executed, false);
  assert.equal(savedShipmentLookup.payload.payment_executed, false);
  assert.equal(savedShipmentLookup.payload.carrier_api_called, false);
  assert.equal(savedShipmentLookup.payload.catalog_published, false);
  assert.equal(savedShipmentLookup.payload.messages.some((message) => message.body_summary === 'Please check the recorded shipment.' && message.author_role === 'CUSTOMER'), true);
  assert.equal(JSON.stringify(savedShipmentLookup.payload).includes(trackingNumber), false);
  assert.equal(JSON.stringify(savedShipmentLookup.payload).includes(supportTracking), false);
  assert.equal(JSON.stringify(savedShipmentLookup.payload).includes('content_hash'), false);
  const snapshotBody = {
    request_id: 'http-snap-0001',
    order_ref: 'HTTP-ORDER-NOTE1',
    customer_subject: buyerSubject,
    line_title: 'HTTP print',
    quantity: 1
  };
  assert.equal((await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: buyer.token,
    body: {...snapshotBody, request_id: 'http-snap-buyer-01'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: {...snapshotBody, request_id: 'http-snap-hebr-001', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: {...snapshotBody, request_id: 'http-snap-mail-001', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: {...snapshotBody, request_id: 'http-snap-paid-001', financial_state: 'PAID'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: {...snapshotBody, request_id: 'http-snap-cent-001', total_cents: 1000}
  })).response.status, 400);
  const recordedSnapshot = await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: snapshotBody
  });
  assert.equal(recordedSnapshot.response.status, 201);
  assert.equal(recordedSnapshot.payload.financial_state, 'PENDING');
  assert.equal(recordedSnapshot.payload.paid, false);
  assert.equal(recordedSnapshot.payload.pending_not_paid, true);
  assert.equal(recordedSnapshot.payload.payment_executed, false);
  assert.equal(JSON.stringify(recordedSnapshot.payload).includes('total_cents'), false);
  assert.equal(JSON.stringify(recordedSnapshot.payload).includes('price'), false);
  const snapshotReplay = await call(env, '/api/app/orders/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: snapshotBody
  });
  assert.equal(snapshotReplay.response.status, 200);
  assert.equal(snapshotReplay.payload.idempotent, true);
  await seedCatholicCustomerOrder(env.DB, {
    requestId: 'http-conf-seed-0001',
    orderRef: 'HTTP-ORDER-PAID1',
    customerSubject: buyerSubject,
    currency: 'USD',
    financialState: 'PAID',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 1000,
    shippingCents: 0,
    taxCents: 0,
    totalCents: 1000,
    lines: [{title: 'HTTP print', configuration_label: 'Plain', seller_display_name: 'Studio', quantity: 1, line_total_cents: 1000}]
  }, {subject: ownerSubject, ownerSubject});
  const queueBody = {request_id: 'http-conf-queue-0001', order_ref: 'HTTP-ORDER-PAID1'};
  assert.equal((await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: buyer.token,
    body: {...queueBody, request_id: 'http-conf-buyer-001'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: ownerToken,
    body: {...queueBody, request_id: 'http-conf-hebr-0001', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: ownerToken,
    body: {...queueBody, request_id: 'http-conf-mail-0001', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-conf-pend-0001', order_ref: 'HTTP-ORDER-0001'}
  })).response.status, 400);
  const queuedConfirmation = await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: ownerToken,
    body: queueBody
  });
  assert.equal(queuedConfirmation.response.status, 201);
  assert.equal(queuedConfirmation.payload.status, 'QUEUED');
  assert.equal(queuedConfirmation.payload.live_email_sent, false);
  assert.equal(queuedConfirmation.payload.payment_executed, false);
  assert.equal(JSON.stringify(queuedConfirmation.payload).includes('total_cents'), false);
  assert.equal(JSON.stringify(queuedConfirmation.payload).includes('price'), false);
  const queueReplay = await call(env, '/api/app/orders/confirmations', {
    method: 'POST',
    token: ownerToken,
    body: queueBody
  });
  assert.equal(queueReplay.response.status, 200);
  assert.equal(queueReplay.payload.idempotent, true);
  const buyerConfirmation = await call(env, '/api/app/orders/confirmation?order_ref=HTTP-ORDER-PAID1', {token: buyer.token});
  assert.equal(buyerConfirmation.response.status, 200);
  assert.equal(buyerConfirmation.payload.status, 'QUEUED');
  assert.equal(buyerConfirmation.payload.live_email_sent, false);
  assert.equal(JSON.stringify(buyerConfirmation.payload).includes('total_cents'), false);
  const retried = await call(env, '/api/app/orders/confirmations/retry', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-conf-retry-0001', order_ref: 'HTTP-ORDER-PAID1'}
  });
  assert.equal(retried.response.status, 201);
  assert.equal(retried.payload.status, 'RETRY_QUEUED');
  assert.equal(retried.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/orders/confirmations/retry', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-conf-retry-buyer', order_ref: 'HTTP-ORDER-PAID1'}
  })).response.status, 403);
  const retryReplay = await call(env, '/api/app/orders/confirmations/retry', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-conf-retry-0001', order_ref: 'HTTP-ORDER-PAID1'}
  });
  assert.equal(retryReplay.response.status, 200);
  assert.equal(retryReplay.payload.idempotent, true);
  const offeringBody = {
    request_id: 'http-tech-0001',
    slug: 'local-order-desk',
    title: 'Order desk',
    summary: 'Catholic order desk for signed-in members.',
    href: '/app/orders',
    concept_code: '05',
    availability: 'LIVE_LOCAL'
  };
  assert.equal((await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: buyer.token,
    body: {...offeringBody, request_id: 'http-tech-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: {...offeringBody, request_id: 'http-tech-pay', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: {...offeringBody, request_id: 'http-tech-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: {...offeringBody, request_id: 'http-tech-off', concept_code: '01', href: '/offertory'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: {...offeringBody, request_id: 'http-tech-path', href: '/offertory/give'}
  })).response.status, 400);
  const publishedOffering = await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: offeringBody
  });
  assert.equal(publishedOffering.response.status, 201);
  assert.equal(publishedOffering.payload.slug, 'local-order-desk');
  assert.equal(publishedOffering.payload.live_presented, true);
  assert.equal(publishedOffering.payload.native_app_listed, false);
  assert.equal(publishedOffering.payload.live_payment_executed, false);
  assert.equal(publishedOffering.payload.live_email_sent, false);
  const offeringReplay = await call(env, '/api/app/technology-offerings', {
    method: 'POST',
    token: ownerToken,
    body: offeringBody
  });
  assert.equal(offeringReplay.response.status, 200);
  assert.equal(offeringReplay.payload.idempotent, true);
  const offeringList = await call(env, '/api/app/technology-offerings', {token: buyer.token});
  assert.equal(offeringList.response.status, 200);
  assert.equal(offeringList.payload.native_apps_listed, false);
  assert.equal(offeringList.payload.items.some((item) => item.slug === 'local-order-desk' && item.href === '/app/orders'), true);
  const unpublishedShell = await call(env, '/api/app/catalog/list-shell', {token: buyer.token});
  assert.equal(unpublishedShell.response.status, 200);
  assert.equal(unpublishedShell.payload.status, 'UNPUBLISHED');
  assert.equal(unpublishedShell.payload.cart_merge_forbidden, true);
  assert.equal(unpublishedShell.payload.catalog_items_invented, false);
  assert.equal((await call(env, '/api/app/catalog/list-shell?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-shell-buyer', storefront_key: 'CATHOLIC_CHRISTIAN'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-pay', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-invent', invent_inventory: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-merge', cart_merge_allowed: true}
  })).response.status, 409);
  const publishedShell = await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-shell-0001',
      storefront_key: 'CATHOLIC_CHRISTIAN',
      locale_note: 'Catholic list shell. Carts stay separate.'
    }
  });
  assert.equal(publishedShell.response.status, 201);
  assert.equal(publishedShell.payload.status, 'PUBLISHED');
  assert.equal(publishedShell.payload.live_payment_executed, false);
  assert.equal(publishedShell.payload.proposed_copy_production_approved, false);
  assert.equal(publishedShell.payload.other_cart_preserved, true);
  const shellReplay = await call(env, '/api/app/catalog/list-shell', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-shell-0001',
      storefront_key: 'CATHOLIC_CHRISTIAN',
      locale_note: 'Catholic list shell. Carts stay separate.'
    }
  });
  assert.equal(shellReplay.response.status, 200);
  assert.equal(shellReplay.payload.idempotent, true);
  const readyShell = await call(env, '/api/app/catalog/list-shell', {token: buyer.token});
  assert.equal(readyShell.response.status, 200);
  assert.equal(readyShell.payload.published, true);
  assert.equal(readyShell.payload.locale_note, 'Catholic list shell. Carts stay separate.');
  assert.equal((await call(env, '/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-shell-wd-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-wd-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-wd-pay', live_payment_executed: true}
  })).response.status, 400);
  const withdrawnShell = await call(env, '/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-wd-0001', storefront_key: 'CATHOLIC_CHRISTIAN'}
  });
  assert.equal(withdrawnShell.response.status, 201);
  assert.equal(withdrawnShell.payload.status, 'WITHDRAWN');
  assert.equal(withdrawnShell.payload.published, false);
  assert.equal(withdrawnShell.payload.live_payment_executed, false);
  assert.equal(withdrawnShell.payload.cart_merge_forbidden, true);
  const withdrawReplay = await call(env, '/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-shell-wd-0001', storefront_key: 'CATHOLIC_CHRISTIAN'}
  });
  assert.equal(withdrawReplay.response.status, 409);
  const hiddenShell = await call(env, '/api/app/catalog/list-shell', {token: buyer.token});
  assert.equal(hiddenShell.response.status, 200);
  assert.equal(hiddenShell.payload.published, false);
  assert.equal((await call(env, '/api/app/catalog/order', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/order?storefront_key=HEBREW_JEWISH', {token: ownerToken})).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/order?foo=1', {token: ownerToken})).response.status, 404);
  const catalogOrder = await call(env, '/api/app/catalog/order?page=1', {token: ownerToken});
  assert.equal(catalogOrder.response.status, 200);
  assert.equal(catalogOrder.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(catalogOrder.payload.payment_executed, false);
  assert.equal(catalogOrder.payload.hebrew_goods_invented, false);
  assert.equal(Array.isArray(catalogOrder.payload.items), true);
  assert.equal(JSON.stringify(catalogOrder.payload).includes('total_cents'), false);
  assert.equal(JSON.stringify(catalogOrder.payload).includes('price'), false);
  const rankedOrder = sqlite.prepare(
    `SELECT membership_id FROM catalog_storefront_membership_order WHERE storefront_id=? ORDER BY position ASC`
  ).all('00000000-0000-5100-8000-000000000001');
  assert.equal(rankedOrder.length >= 2, true);
  const moveBody = {
    request_id: 'http-order-move-0001',
    expected_version: catalogOrder.payload.order_version,
    membership_id: rankedOrder[1].membership_id,
    place_before: rankedOrder[0].membership_id,
    note: 'Move one Catholic title.'
  };
  assert.equal((await call(env, '/api/app/catalog/order', {
    method: 'POST',
    token: buyer.token,
    body: {...moveBody, request_id: 'http-order-move-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/order', {
    method: 'POST',
    token: ownerToken,
    body: {...moveBody, request_id: 'http-order-move-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/order', {
    method: 'POST',
    token: ownerToken,
    body: {...moveBody, request_id: 'http-order-move-pay', live_payment_executed: true}
  })).response.status, 400);
  const movedOrder = await call(env, '/api/app/catalog/order', {
    method: 'POST',
    token: ownerToken,
    body: moveBody
  });
  assert.equal(movedOrder.response.status, 201);
  assert.equal(movedOrder.payload.moved_membership_id, rankedOrder[1].membership_id);
  assert.equal(movedOrder.payload.payment_executed, false);
  assert.equal(movedOrder.payload.hebrew_goods_invented, false);
  assert.equal(JSON.stringify(movedOrder.payload).includes('price'), false);
  const movedRead = await call(env, '/api/app/catalog/order?page=1', {token: ownerToken});
  assert.equal(movedRead.response.status, 200);
  assert.equal(movedRead.payload.items[0].membership_id, rankedOrder[1].membership_id);
  assert.equal((await call(env, '/api/app/catalog/order', {
    method: 'POST',
    token: ownerToken,
    body: moveBody
  })).response.status, 409);
  const lifeMembership = seedPublishedCatholic(sqlite, 'life');
  const lifeHash = 'd'.repeat(64);
  const archiveBody = {
    request_id: 'http-life-arch-0001',
    membership_id: lifeMembership,
    action: 'ARCHIVE',
    expected_state: 'PUBLISHED',
    expected_content_version: 1,
    expected_content_hash: lifeHash,
    note: 'Archive one Catholic title.'
  };
  assert.equal((await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: buyer.token,
    body: {...archiveBody, request_id: 'http-life-arch-buyer'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: {...archiveBody, request_id: 'http-life-arch-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: {...archiveBody, request_id: 'http-life-arch-pay', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: {...archiveBody, request_id: 'http-life-arch-stale', expected_state: 'DRAFT'}
  })).response.status, 409);
  const archived = await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: archiveBody
  });
  assert.equal(archived.response.status, 201);
  assert.equal(archived.payload.from_state, 'PUBLISHED');
  assert.equal(archived.payload.to_state, 'ARCHIVED');
  assert.equal(archived.payload.payment_executed, false);
  assert.equal(archived.payload.hebrew_goods_invented, false);
  const archiveReplay = await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: archiveBody
  });
  assert.equal(archiveReplay.response.status, 200);
  assert.equal(archiveReplay.payload.idempotent, true);
  const restored = await call(env, '/api/app/catalog/lifecycle', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-life-restore-01',
      membership_id: lifeMembership,
      action: 'RESTORE',
      expected_state: 'ARCHIVED',
      expected_content_version: 1,
      expected_content_hash: lifeHash,
      note: 'Restore one Catholic title.'
    }
  });
  assert.equal(restored.response.status, 201);
  assert.equal(restored.payload.from_state, 'ARCHIVED');
  assert.equal(restored.payload.to_state, 'DRAFT');
  assert.equal(restored.payload.payment_executed, false);
  const seoBody = {
    request_id: 'http-seo-create-0001',
    membership_id: lifeMembership,
    expected_content_version: 1,
    expected_content_hash: lifeHash,
    seo_title: 'Catholic draft title',
    meta_description: 'Search text for one Catholic draft.'
  };
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: buyer.token,
    body: {...seoBody, request_id: 'http-seo-buyer-0001'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoBody, request_id: 'http-seo-hebr-0001', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoBody, request_id: 'http-seo-pay-00001', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoBody, request_id: 'http-seo-pub-000001', membership_id: membershipId}
  })).response.status, 422);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoBody, request_id: 'http-seo-stale-0001', expected_content_hash: 'a'.repeat(64)}
  })).response.status, 409);
  const savedSeo = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: seoBody
  });
  assert.equal(savedSeo.response.status, 201);
  assert.equal(savedSeo.payload.seo_version, 1);
  assert.equal(savedSeo.payload.payment_executed, false);
  assert.equal(savedSeo.payload.hebrew_goods_invented, false);
  assert.equal(JSON.stringify(savedSeo.payload).includes('price'), false);
  const seoReplay = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: seoBody
  });
  assert.equal(seoReplay.response.status, 200);
  assert.equal(seoReplay.payload.idempotent, true);
  const seoUpdate = {
    ...seoBody,
    request_id: 'http-seo-update-0001',
    seo_title: 'Catholic draft title revised',
    meta_description: 'Revised search text for one Catholic draft.',
    expected_seo_version: savedSeo.payload.seo_version,
    expected_seo_hash: savedSeo.payload.seo_hash
  };
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoUpdate, expected_seo_hash: undefined}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: buyer.token,
    body: {...seoUpdate, request_id: 'http-seo-upd-buyer1'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoUpdate, request_id: 'http-seo-upd-hebr01', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoUpdate, request_id: 'http-seo-upd-pay001', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: {...seoUpdate, request_id: 'http-seo-upd-stale1', expected_seo_hash: 'b'.repeat(64)}
  })).response.status, 409);
  const revisedSeo = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: seoUpdate
  });
  assert.equal(revisedSeo.response.status, 201);
  assert.equal(revisedSeo.payload.seo_version, 2);
  assert.equal(revisedSeo.payload.payment_executed, false);
  assert.equal(revisedSeo.payload.hebrew_goods_invented, false);
  const seoUpdateReplay = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: ownerToken,
    body: seoUpdate
  });
  assert.equal(seoUpdateReplay.response.status, 200);
  assert.equal(seoUpdateReplay.payload.idempotent, true);
  const tagMembership = seedPublishedCatholic(sqlite, 'tags');
  assert.equal((await call(env, '/api/app/catalog/tags', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-tags-buyer', membership_id: tagMembership, tags: 'Rosary'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/tags', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tags-hebr',
      membership_id: tagMembership,
      tags: 'Rosary',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/tags', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-tags-pay', membership_id: tagMembership, tags: 'Rosary', payment_executed: true}
  })).response.status, 400);
  const savedTags = await call(env, '/api/app/catalog/tags', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-tags-0001', membership_id: tagMembership, tags: 'Rosary, Saint Joseph'}
  });
  assert.equal(savedTags.response.status, 201);
  assert.equal(savedTags.payload.hebrew_inventory, false);
  assert.equal(savedTags.payload.payment_executed, false);
  assert.deepEqual(savedTags.payload.tags.map((tag) => tag.label), ['Rosary', 'Saint Joseph']);
  const replayTags = await call(env, '/api/app/catalog/tags', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-tags-0001', membership_id: tagMembership, tags: 'Rosary, Saint Joseph'}
  });
  assert.equal(replayTags.response.status, 200);
  assert.equal(replayTags.payload.idempotent, true);
  const listedTags = await call(env, `/api/app/catalog/tags?membership_id=${tagMembership}`, {token: buyer.token});
  assert.equal(listedTags.response.status, 200);
  assert.equal(listedTags.payload.tags.length, 2);
  assert.equal((await call(env, `/api/app/catalog/tags?membership_id=${tagMembership}&storefront_key=HEBREW_JEWISH`, {
    token: buyer.token
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catalog/tags?foo=1', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, `/api/app/catalog/tags?membership_id=${tagMembership}`, {token: maker.token})).response.status, 403);
});

test('FamilyTies accept, artisan workspace, and vault objects use signed-in personas not admin routes', async () => {
  const {env, sqlite} = await fixture();
  const ownerToken = await readyOwner(env);
  const contributor = await readyMember(env, ownerToken, {
    handle: 'http-contributor',
    role: 'CONTRIBUTOR',
    prefix: 'http-fam'
  });
  const ownerSession = await call(env, '/api/app/session', {token: ownerToken});
  const contribSession = await call(env, '/api/app/home', {token: contributor.token});
  const ownerSubject = sqlite.prepare("SELECT account_subject FROM member_accounts WHERE handle='sandbox-owner'").get().account_subject;
  const contributorSubject = sqlite.prepare("SELECT account_subject FROM member_accounts WHERE handle='http-contributor'").get().account_subject;
  const family = await createFamilySpace(env.DB, {
    requestId: 'http-family-create-0001',
    displayName: 'HTTP family'
  }, {subject: ownerSubject, ownerSubject});
  const invitation = await createFamilyInvitation(env.DB, {
    requestId: 'http-family-invite-0001',
    familyId: family.family_id,
    inviteeSubject: contributorSubject,
    invitationToken: 'invtok-http-accept-0001'
  }, {subject: ownerSubject, ownerSubject});
  const listed = await call(env, '/api/app/family', {token: contributor.token});
  assert.equal(listed.response.status, 200);
  assert.equal(listed.payload.pending_invitations, 1);
  assert.equal(listed.payload.pending[0].invitation_id, invitation.invitation_id);
  assert.equal(listed.payload.pending[0].display_name, 'HTTP family');
  const steal = await call(env, '/api/app/family/invitations/accept', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-family-steal-id-001', invitation_id: invitation.invitation_id}
  });
  assert.equal(steal.response.status, 404);
  const accepted = await call(env, '/api/app/family/invitations/accept', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-family-accept-0001', invitation_id: invitation.invitation_id}
  });
  assert.equal(accepted.response.status, 200);
  assert.equal(accepted.payload.status, 'ACCEPTED');
  assert.equal(accepted.payload.invitation_id, invitation.invitation_id);
  const spaceAfterAccept = await call(env, `/api/app/family/space?family_id=${accepted.payload.family_id}`, {
    token: contributor.token
  });
  assert.equal(spaceAfterAccept.response.status, 200);
  assert.equal(spaceAfterAccept.payload.invitation_only, true);
  const spaceBody = {
    request_id: 'http-fam-space-0001',
    display_name: 'HTTP contributor family'
  };
  assert.equal((await call(env, '/api/app/family/space', {
    method: 'POST',
    token: contributor.token,
    body: {...spaceBody, request_id: 'http-fam-space-hebr1', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/space', {
    method: 'POST',
    token: contributor.token,
    body: {...spaceBody, request_id: 'http-fam-space-mail1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/space', {
    method: 'POST',
    token: contributor.token,
    body: {...spaceBody, request_id: 'http-fam-space-faith1', faith_inferred: true}
  })).response.status, 400);
  const startedSpace = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: contributor.token,
    body: spaceBody
  });
  assert.equal(startedSpace.response.status, 201);
  assert.equal(startedSpace.payload.display_name, 'HTTP contributor family');
  assert.equal(startedSpace.payload.status, 'ACTIVE');
  assert.equal(startedSpace.payload.invitation_only, true);
  assert.equal(startedSpace.payload.faith_inferred, false);
  assert.equal(startedSpace.payload.live_email_sent, false);
  assert.equal(startedSpace.payload.payment_executed, false);
  assert.equal(JSON.stringify(startedSpace.payload).includes('price'), false);
  const spaceReplay = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: contributor.token,
    body: spaceBody
  });
  assert.equal(spaceReplay.response.status, 200);
  assert.equal(spaceReplay.payload.idempotent, true);
  const invitee = await readyMember(env, ownerToken, {
    handle: 'http-invitee',
    role: 'BUYER',
    prefix: 'http-inv'
  });
  const roomBody = {
    request_id: 'http-fam-tv-0001',
    family_id: startedSpace.payload.family_id,
    title: 'HTTP family gathering'
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: invitee.token,
    body: roomBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {...roomBody, request_id: 'http-fam-tv-hebr1', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {...roomBody, request_id: 'http-fam-tv-mail1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {...roomBody, request_id: 'http-fam-tv-live1', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {...roomBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: roomBody
  })).response.status, 404);
  const openedRoom = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: roomBody
  });
  assert.equal(openedRoom.response.status, 201);
  assert.equal(openedRoom.payload.family_id, startedSpace.payload.family_id);
  assert.equal(openedRoom.payload.title, 'HTTP family gathering');
  assert.equal(openedRoom.payload.status, 'OPEN');
  assert.equal(openedRoom.payload.synthetic_media, true);
  assert.equal(openedRoom.payload.live_sfu_bound, false);
  assert.equal(openedRoom.payload.public_discovery, false);
  assert.equal(openedRoom.payload.photo_attached, false);
  assert.equal(openedRoom.payload.live_email_sent, false);
  assert.equal(openedRoom.payload.idempotent, false);
  assert.equal(JSON.stringify(openedRoom.payload).includes('price'), false);
  assert.equal(JSON.stringify(openedRoom.payload).includes('content_hash'), false);
  const roomReplay = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: roomBody
  });
  assert.equal(roomReplay.response.status, 200);
  assert.equal(roomReplay.payload.room_id, openedRoom.payload.room_id);
  assert.equal(roomReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {...roomBody, title: 'A different gathering'}
  })).response.status, 409);
  const inviteBody = {
    request_id: 'http-fam-tv-invite-01',
    room_id: openedRoom.payload.room_id,
    family_id: family.family_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: invitee.token,
    body: inviteBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, request_id: 'http-fam-tv-invite-hb', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, request_id: 'http-fam-tv-invite-em', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, request_id: 'http-fam-tv-invite-lv', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, request_id: 'http-fam-tv-invite-me', family_id: startedSpace.payload.family_id}
  })).response.status, 409);
  const invited = await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: inviteBody
  });
  assert.equal(invited.response.status, 201);
  assert.equal(invited.payload.room_id, openedRoom.payload.room_id);
  assert.equal(invited.payload.family_id, family.family_id);
  assert.equal(invited.payload.status, 'INVITED');
  assert.equal(invited.payload.live_sfu_bound, false);
  assert.equal(invited.payload.photo_attached, false);
  assert.equal(invited.payload.live_email_sent, false);
  assert.equal(invited.payload.idempotent, false);
  assert.equal(JSON.stringify(invited.payload).includes('price'), false);
  assert.equal(JSON.stringify(invited.payload).includes('content_hash'), false);
  const inviteReplay = await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: inviteBody
  });
  assert.equal(inviteReplay.response.status, 200);
  assert.equal(inviteReplay.payload.membership_id, invited.payload.membership_id);
  assert.equal(inviteReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms/invite', {
    method: 'POST',
    token: contributor.token,
    body: {...inviteBody, request_id: 'http-fam-tv-invite-02'}
  })).response.status, 409);
  const joinBody = {
    request_id: 'http-fam-tv-join-0001',
    room_id: openedRoom.payload.room_id,
    family_id: family.family_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: invitee.token,
    body: joinBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, request_id: 'http-fam-tv-join-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, request_id: 'http-fam-tv-join-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, request_id: 'http-fam-tv-join-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, request_id: 'http-fam-tv-join-host', family_id: startedSpace.payload.family_id}
  })).response.status, 403);
  const joined = await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: joinBody
  });
  assert.equal(joined.response.status, 201);
  assert.equal(joined.payload.room_id, openedRoom.payload.room_id);
  assert.equal(joined.payload.family_id, family.family_id);
  assert.equal(joined.payload.status, 'WAITING');
  assert.equal(joined.payload.live_sfu_bound, false);
  assert.equal(joined.payload.photo_attached, false);
  assert.equal(joined.payload.live_email_sent, false);
  assert.equal(joined.payload.idempotent, false);
  assert.equal(JSON.stringify(joined.payload).includes('price'), false);
  assert.equal(JSON.stringify(joined.payload).includes('content_hash'), false);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: joinBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/join', {
    method: 'POST',
    token: contributor.token,
    body: {...joinBody, request_id: 'http-fam-tv-join-0002'}
  })).response.status, 403);
  const admitBody = {
    request_id: 'http-fam-tv-admit-001',
    room_id: openedRoom.payload.room_id,
    family_id: family.family_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: invitee.token,
    body: admitBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: {...admitBody, request_id: 'http-fam-tv-admit-hb1', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: {...admitBody, request_id: 'http-fam-tv-admit-em1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: {...admitBody, request_id: 'http-fam-tv-admit-lv1', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: {...admitBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: {...admitBody, request_id: 'http-fam-tv-admit-me1', family_id: startedSpace.payload.family_id}
  })).response.status, 409);
  const admitted = await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: admitBody
  });
  assert.equal(admitted.response.status, 201);
  assert.equal(admitted.payload.room_id, openedRoom.payload.room_id);
  assert.equal(admitted.payload.family_id, family.family_id);
  assert.equal(admitted.payload.status, 'ADMITTED');
  assert.equal(admitted.payload.seat_number, 2);
  assert.equal(admitted.payload.admitted_count, 2);
  assert.equal(admitted.payload.media_token_issued, false);
  assert.equal(admitted.payload.live_sfu_bound, false);
  assert.equal(admitted.payload.photo_attached, false);
  assert.equal(admitted.payload.live_email_sent, false);
  assert.equal(admitted.payload.idempotent, false);
  assert.equal(JSON.stringify(admitted.payload).includes('price'), false);
  assert.equal(JSON.stringify(admitted.payload).includes('content_hash'), false);
  assert.equal((await call(env, '/api/app/family/tv/rooms/admit', {
    method: 'POST',
    token: contributor.token,
    body: admitBody
  })).response.status, 409);
  const lockBody = {
    request_id: 'http-fam-tv-lock-0001',
    room_id: openedRoom.payload.room_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: invitee.token,
    body: lockBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: {...lockBody, request_id: 'http-fam-tv-lock-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: {...lockBody, request_id: 'http-fam-tv-lock-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: {...lockBody, request_id: 'http-fam-tv-lock-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: {...lockBody, photo: 'room.jpg'}
  })).response.status, 400);
  const locked = await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: lockBody
  });
  assert.equal(locked.response.status, 201);
  assert.equal(locked.payload.room_id, openedRoom.payload.room_id);
  assert.equal(locked.payload.status, 'LOCKED');
  assert.equal(locked.payload.joins_accepted, false);
  assert.equal(locked.payload.live_sfu_bound, false);
  assert.equal(locked.payload.photo_attached, false);
  assert.equal(locked.payload.live_email_sent, false);
  assert.equal(locked.payload.idempotent, false);
  assert.equal(JSON.stringify(locked.payload).includes('price'), false);
  assert.equal(JSON.stringify(locked.payload).includes('content_hash'), false);
  const lockReplay = await call(env, '/api/app/family/tv/rooms/lock', {
    method: 'POST',
    token: contributor.token,
    body: lockBody
  });
  assert.equal(lockReplay.response.status, 200);
  assert.equal(lockReplay.payload.status, 'LOCKED');
  assert.equal(lockReplay.payload.idempotent, true);
  const privacyBody = {
    request_id: 'http-fam-tv-priv-0001',
    room_id: openedRoom.payload.room_id,
    captions_enabled: true
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: invitee.token,
    body: privacyBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: {...privacyBody, request_id: 'http-fam-tv-priv-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: {...privacyBody, request_id: 'http-fam-tv-priv-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: {...privacyBody, request_id: 'http-fam-tv-priv-live', live_recording: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: {...privacyBody, request_id: 'http-fam-tv-priv-rec1', recording_active: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: {...privacyBody, photo: 'room.jpg'}
  })).response.status, 400);
  const privacy = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: privacyBody
  });
  assert.equal(privacy.response.status, 201);
  assert.equal(privacy.payload.room_id, openedRoom.payload.room_id);
  assert.equal(privacy.payload.captions_enabled, true);
  assert.equal(privacy.payload.recording_consent_required, true);
  assert.equal(privacy.payload.recording_default_off, true);
  assert.equal(privacy.payload.recording_active, false);
  assert.equal(privacy.payload.live_recording_executed, false);
  assert.equal(privacy.payload.photo_attached, false);
  assert.equal(privacy.payload.live_email_sent, false);
  assert.equal(privacy.payload.idempotent, false);
  assert.equal(JSON.stringify(privacy.payload).includes('price'), false);
  assert.equal(JSON.stringify(privacy.payload).includes('content_hash'), false);
  const privacyReplay = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: contributor.token,
    body: privacyBody
  });
  assert.equal(privacyReplay.response.status, 200);
  assert.equal(privacyReplay.payload.captions_enabled, true);
  assert.equal(privacyReplay.payload.recording_active, false);
  assert.equal(privacyReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: ownerToken,
    body: privacyBody
  })).response.status, 409);
  const captionBody = {
    request_id: 'http-fam-tv-cap-0001',
    room_id: openedRoom.payload.room_id,
    language_code: 'en',
    label: 'English captions',
    track_ref: 'caption-en-sandbox'
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: invitee.token,
    body: captionBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: {...captionBody, request_id: 'http-fam-tv-cap-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: {...captionBody, request_id: 'http-fam-tv-cap-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: {...captionBody, request_id: 'http-fam-tv-cap-byte', media_bytes: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: {...captionBody, photo: 'room.jpg'}
  })).response.status, 400);
  const caption = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: captionBody
  });
  assert.equal(caption.response.status, 201);
  assert.equal(caption.payload.room_id, openedRoom.payload.room_id);
  assert.equal(caption.payload.language_code, 'en');
  assert.equal(caption.payload.label, 'English captions');
  assert.equal(caption.payload.status, 'PUBLISHED');
  assert.equal(caption.payload.media_bytes_stored, false);
  assert.equal(caption.payload.photo_attached, false);
  assert.equal(caption.payload.live_email_sent, false);
  assert.equal(caption.payload.idempotent, false);
  assert.equal(typeof caption.payload.caption_track_id, 'string');
  assert.equal(JSON.stringify(caption.payload).includes('price'), false);
  assert.equal(JSON.stringify(caption.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(caption.payload).includes('track_ref'), false);
  assert.equal(JSON.stringify(caption.payload).includes('caption-en-sandbox'), false);
  const captionReplay = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: captionBody
  });
  assert.equal(captionReplay.response.status, 200);
  assert.equal(captionReplay.payload.caption_track_id, caption.payload.caption_track_id);
  assert.equal(captionReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: ownerToken,
    body: captionBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: contributor.token,
    body: {...captionBody, request_id: 'http-fam-tv-cap-0002'}
  })).response.status, 409);
  const previewBody = {
    request_id: 'http-fam-tv-prev-0001',
    room_id: openedRoom.payload.room_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: invitee.token,
    body: previewBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: {...previewBody, request_id: 'http-fam-tv-prev-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: {...previewBody, request_id: 'http-fam-tv-prev-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: {...previewBody, request_id: 'http-fam-tv-prev-live', execute_live_recording: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: {...previewBody, photo: 'room.jpg'}
  })).response.status, 400);
  const preview = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: previewBody
  });
  assert.equal(preview.response.status, 201);
  assert.equal(preview.payload.room_id, openedRoom.payload.room_id);
  assert.equal(preview.payload.status, 'PREVIEW_ONLY');
  assert.equal(preview.payload.recording_default_off, true);
  assert.equal(preview.payload.live_recording_executed, false);
  assert.equal(preview.payload.media_bytes_stored, false);
  assert.equal(preview.payload.photo_attached, false);
  assert.equal(preview.payload.live_email_sent, false);
  assert.equal(preview.payload.idempotent, false);
  assert.equal(typeof preview.payload.preview_id, 'string');
  assert.equal(JSON.stringify(preview.payload).includes('price'), false);
  assert.equal(JSON.stringify(preview.payload).includes('content_hash'), false);
  const previewReplay = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: contributor.token,
    body: previewBody
  });
  assert.equal(previewReplay.response.status, 200);
  assert.equal(previewReplay.payload.preview_id, preview.payload.preview_id);
  assert.equal(previewReplay.payload.status, 'PREVIEW_ONLY');
  assert.equal(previewReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: ownerToken,
    body: previewBody
  })).response.status, 409);
  const closeBody = {
    request_id: 'http-fam-tv-close-001',
    room_id: openedRoom.payload.room_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: invitee.token,
    body: closeBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: {...closeBody, request_id: 'http-fam-tv-close-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: {...closeBody, request_id: 'http-fam-tv-close-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: {...closeBody, request_id: 'http-fam-tv-close-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: {...closeBody, photo: 'room.jpg'}
  })).response.status, 400);
  const closed = await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: closeBody
  });
  assert.equal(closed.response.status, 201);
  assert.equal(closed.payload.room_id, openedRoom.payload.room_id);
  assert.equal(closed.payload.status, 'CLOSED');
  assert.equal(closed.payload.joins_accepted, false);
  assert.equal(closed.payload.live_sfu_bound, false);
  assert.equal(closed.payload.photo_attached, false);
  assert.equal(closed.payload.live_email_sent, false);
  assert.equal(closed.payload.idempotent, false);
  assert.equal(JSON.stringify(closed.payload).includes('price'), false);
  assert.equal(JSON.stringify(closed.payload).includes('content_hash'), false);
  const closeReplay = await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: contributor.token,
    body: closeBody
  });
  assert.equal(closeReplay.response.status, 200);
  assert.equal(closeReplay.payload.status, 'CLOSED');
  assert.equal(closeReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/rooms/close', {
    method: 'POST',
    token: ownerToken,
    body: closeBody
  })).response.status, 409);
  const removeBody = {
    request_id: 'http-fam-tv-remove-01',
    room_id: openedRoom.payload.room_id,
    family_id: family.family_id
  };
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: invitee.token,
    body: removeBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: {...removeBody, request_id: 'http-fam-tv-rm-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: {...removeBody, request_id: 'http-fam-tv-rm-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: {...removeBody, request_id: 'http-fam-tv-rm-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: {...removeBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: {...removeBody, request_id: 'http-fam-tv-rm-host', family_id: startedSpace.payload.family_id}
  })).response.status, 409);
  const removed = await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: removeBody
  });
  assert.equal(removed.response.status, 201);
  assert.equal(removed.payload.room_id, openedRoom.payload.room_id);
  assert.equal(removed.payload.family_id, family.family_id);
  assert.equal(removed.payload.status, 'REMOVED');
  assert.equal(removed.payload.seat_number, null);
  assert.equal(removed.payload.joins_accepted, false);
  assert.equal(removed.payload.live_sfu_bound, false);
  assert.equal(removed.payload.photo_attached, false);
  assert.equal(removed.payload.live_email_sent, false);
  assert.equal(removed.payload.idempotent, false);
  assert.equal(JSON.stringify(removed.payload).includes('price'), false);
  assert.equal(JSON.stringify(removed.payload).includes('content_hash'), false);
  assert.equal((await call(env, '/api/app/family/tv/rooms/remove', {
    method: 'POST',
    token: contributor.token,
    body: removeBody
  })).response.status, 409);
  const snapshotPath = `/api/app/family/tv/rooms/snapshot?room_id=${openedRoom.payload.room_id}`;
  assert.equal((await call(env, snapshotPath, {token: invitee.token})).response.status, 404);
  assert.equal((await call(env, `${snapshotPath}&storefront=HEBREW_JEWISH`, {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, `${snapshotPath}&foo=1`, {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/snapshot?room_id=missing-room-000000000001', {
    token: contributor.token
  })).response.status, 404);
  const snapshot = await call(env, snapshotPath, {token: contributor.token});
  assert.equal(snapshot.response.status, 200);
  assert.equal(snapshot.payload.room_id, openedRoom.payload.room_id);
  assert.equal(snapshot.payload.family_id, startedSpace.payload.family_id);
  assert.equal(snapshot.payload.title, 'HTTP family gathering');
  assert.equal(snapshot.payload.status, 'CLOSED');
  assert.equal(snapshot.payload.live_sfu_bound, false);
  assert.equal(snapshot.payload.public_discovery, false);
  assert.equal(snapshot.payload.photo_attached, false);
  assert.equal(snapshot.payload.live_email_sent, false);
  const guestSeat = snapshot.payload.memberships.find((row) => row.family_id === family.family_id);
  assert.equal(guestSeat.status, 'REMOVED');
  assert.equal(guestSeat.seat_number, null);
  assert.equal(JSON.stringify(snapshot.payload).includes('host_subject'), false);
  assert.equal(JSON.stringify(snapshot.payload).includes('price'), false);
  assert.equal(JSON.stringify(snapshot.payload).includes('content_hash'), false);
  const privacyPath = `/api/app/family/tv/rooms/privacy?room_id=${openedRoom.payload.room_id}`;
  assert.equal((await call(env, privacyPath, {token: invitee.token})).response.status, 404);
  assert.equal((await call(env, `${privacyPath}&storefront=HEBREW_JEWISH`, {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, `${privacyPath}&foo=1`, {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/rooms/privacy?room_id=missing-room-000000000001', {
    token: contributor.token
  })).response.status, 404);
  const privacyRead = await call(env, privacyPath, {token: contributor.token});
  assert.equal(privacyRead.response.status, 200);
  assert.equal(privacyRead.payload.room_id, openedRoom.payload.room_id);
  assert.equal(privacyRead.payload.captions_enabled, true);
  assert.equal(privacyRead.payload.recording_consent_required, true);
  assert.equal(privacyRead.payload.recording_default_off, true);
  assert.equal(privacyRead.payload.recording_active, false);
  assert.equal(privacyRead.payload.live_recording_executed, false);
  assert.equal(privacyRead.payload.photo_attached, false);
  assert.equal(privacyRead.payload.live_email_sent, false);
  assert.equal(privacyRead.payload.captions.length, 1);
  assert.equal(privacyRead.payload.captions[0].language_code, 'en');
  assert.equal(privacyRead.payload.captions[0].label, 'English captions');
  assert.equal(privacyRead.payload.captions[0].status, 'PUBLISHED');
  assert.equal(privacyRead.payload.captions[0].caption_track_id, caption.payload.caption_track_id);
  assert.equal('track_ref' in privacyRead.payload.captions[0], false);
  assert.equal(JSON.stringify(privacyRead.payload).includes('price'), false);
  assert.equal(JSON.stringify(privacyRead.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(privacyRead.payload).includes('track_ref'), false);
  const pairBody = {
    request_id: 'http-fam-tv-pair-0001',
    family_id: startedSpace.payload.family_id,
    device_label: 'HTTP living room',
    display_code: '482913'
  };
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: invitee.token,
    body: pairBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: {...pairBody, request_id: 'http-fam-tv-pair-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: {...pairBody, request_id: 'http-fam-tv-pair-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: {...pairBody, photo: 'room.jpg'}
  })).response.status, 400);
  const paired = await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: pairBody
  });
  assert.equal(paired.response.status, 201);
  assert.equal(paired.payload.family_id, startedSpace.payload.family_id);
  assert.equal(paired.payload.device_label, 'HTTP living room');
  assert.equal(paired.payload.status, 'OPEN');
  assert.equal(paired.payload.ttl_seconds, 120);
  assert.equal(paired.payload.pairing_code_returned, false);
  assert.equal(paired.payload.live_sfu_bound, false);
  assert.equal(paired.payload.photo_attached, false);
  assert.equal(paired.payload.live_email_sent, false);
  assert.equal(paired.payload.idempotent, false);
  assert.equal(typeof paired.payload.challenge_id, 'string');
  assert.equal(typeof paired.payload.device_id, 'string');
  assert.equal(typeof paired.payload.expires_at, 'number');
  assert.equal(JSON.stringify(paired.payload).includes('482913'), false);
  assert.equal(JSON.stringify(paired.payload).includes('display_code'), false);
  assert.equal(JSON.stringify(paired.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(paired.payload).includes('price'), false);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: pairBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: ownerToken,
    body: pairBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/pairing', {
    method: 'POST',
    token: contributor.token,
    body: {...pairBody, request_id: 'http-fam-tv-pair-0002'}
  })).response.status, 409);
  const approveBody = {
    request_id: 'http-fam-tv-appr-0001',
    display_code: '482913'
  };
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: invitee.token,
    body: approveBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: {...approveBody, request_id: 'http-fam-tv-appr-miss', display_code: '000000'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: {...approveBody, request_id: 'http-fam-tv-appr-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: {...approveBody, request_id: 'http-fam-tv-appr-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: {...approveBody, photo: 'room.jpg'}
  })).response.status, 400);
  const approved = await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: approveBody
  });
  assert.equal(approved.response.status, 201);
  assert.equal(approved.payload.challenge_id, paired.payload.challenge_id);
  assert.equal(approved.payload.device_id, paired.payload.device_id);
  assert.equal(approved.payload.family_id, startedSpace.payload.family_id);
  assert.equal(approved.payload.scope, 'TV_RECEIVER');
  assert.equal(approved.payload.status, 'APPROVED');
  assert.equal(approved.payload.unrestricted_admin, false);
  assert.equal(approved.payload.pairing_code_returned, false);
  assert.equal(approved.payload.live_sfu_bound, false);
  assert.equal(approved.payload.photo_attached, false);
  assert.equal(approved.payload.live_email_sent, false);
  assert.equal(approved.payload.idempotent, false);
  assert.equal(typeof approved.payload.grant_id, 'string');
  assert.equal(typeof approved.payload.grant_expires_at, 'number');
  assert.equal(JSON.stringify(approved.payload).includes('482913'), false);
  assert.equal(JSON.stringify(approved.payload).includes('display_code'), false);
  assert.equal(JSON.stringify(approved.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(approved.payload).includes('price'), false);
  const approveReplay = await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: approveBody
  });
  assert.equal(approveReplay.response.status, 200);
  assert.equal(approveReplay.payload.grant_id, approved.payload.grant_id);
  assert.equal(approveReplay.payload.status, 'APPROVED');
  assert.equal(approveReplay.payload.idempotent, true);
  assert.equal(JSON.stringify(approveReplay.payload).includes('482913'), false);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: ownerToken,
    body: approveBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/pairing/approve', {
    method: 'POST',
    token: contributor.token,
    body: {...approveBody, request_id: 'http-fam-tv-appr-0002'}
  })).response.status, 409);
  const revokeBody = {
    request_id: 'http-fam-tv-revk-0001',
    grant_id: approved.payload.grant_id
  };
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: invitee.token,
    body: revokeBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...revokeBody, request_id: 'http-fam-tv-revk-miss', grant_id: 'fttvgrant-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...revokeBody, request_id: 'http-fam-tv-revk-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...revokeBody, request_id: 'http-fam-tv-revk-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...revokeBody, photo: 'room.jpg'}
  })).response.status, 400);
  const revoked = await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: revokeBody
  });
  assert.equal(revoked.response.status, 201);
  assert.equal(revoked.payload.grant_id, approved.payload.grant_id);
  assert.equal(revoked.payload.device_id, approved.payload.device_id);
  assert.equal(revoked.payload.family_id, startedSpace.payload.family_id);
  assert.equal(revoked.payload.status, 'REVOKED');
  assert.equal(revoked.payload.unrestricted_admin, false);
  assert.equal(revoked.payload.live_sfu_bound, false);
  assert.equal(revoked.payload.photo_attached, false);
  assert.equal(revoked.payload.live_email_sent, false);
  assert.equal(revoked.payload.idempotent, false);
  assert.equal(JSON.stringify(revoked.payload).includes('482913'), false);
  assert.equal(JSON.stringify(revoked.payload).includes('display_code'), false);
  assert.equal(JSON.stringify(revoked.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(revoked.payload).includes('price'), false);
  const revokeReplay = await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: revokeBody
  });
  assert.equal(revokeReplay.response.status, 200);
  assert.equal(revokeReplay.payload.grant_id, approved.payload.grant_id);
  assert.equal(revokeReplay.payload.status, 'REVOKED');
  assert.equal(revokeReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: ownerToken,
    body: revokeBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...revokeBody, request_id: 'http-fam-tv-revk-0002'}
  })).response.status, 409);
  const statusPath = `/api/app/family/tv/pairing/status?challenge_id=${paired.payload.challenge_id}`;
  assert.equal((await call(env, statusPath, {token: invitee.token})).response.status, 404);
  assert.equal((await call(env, `${statusPath}&storefront=HEBREW_JEWISH`, {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, `${statusPath}&foo=1`, {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, `${statusPath}&live_email_sent=true`, {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/status?challenge_id=missing-challenge-0000000001', {
    token: contributor.token
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/pairing/status', {token: contributor.token})).response.status, 404);
  const challengeStatus = await call(env, statusPath, {token: contributor.token});
  assert.equal(challengeStatus.response.status, 200);
  assert.equal(challengeStatus.payload.challenge_id, paired.payload.challenge_id);
  assert.equal(challengeStatus.payload.family_id, startedSpace.payload.family_id);
  assert.equal(challengeStatus.payload.device_id, approved.payload.device_id);
  assert.equal(Number.isSafeInteger(challengeStatus.payload.expires_at), true);
  assert.equal(challengeStatus.payload.status, 'CONSUMED');
  assert.equal(challengeStatus.payload.pairing_code_returned, false);
  assert.equal(challengeStatus.payload.unrestricted_admin, false);
  assert.equal(challengeStatus.payload.live_sfu_bound, false);
  assert.equal(challengeStatus.payload.photo_attached, false);
  assert.equal(challengeStatus.payload.live_email_sent, false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('482913'), false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('display_code'), false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('code_hash'), false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('approved_by'), false);
  assert.equal(JSON.stringify(challengeStatus.payload).includes('price'), false);
  const ownerStatus = await call(env, statusPath, {token: ownerToken});
  assert.equal(ownerStatus.response.status, 200);
  assert.equal(ownerStatus.payload.challenge_id, paired.payload.challenge_id);
  assert.equal(ownerStatus.payload.status, 'CONSUMED');
  assert.equal(ownerStatus.payload.pairing_code_returned, false);
  const closedSnapshot = await call(env, `/api/app/family/tv/rooms/snapshot?room_id=${openedRoom.payload.room_id}`, {
    token: contributor.token
  });
  const closedHost = closedSnapshot.payload.memberships.find((row) => row.status === 'ADMITTED');
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-fam-tv-media-closed',
      room_id: openedRoom.payload.room_id,
      membership_id: closedHost.membership_id,
      endpoint_role: 'TV_RECEIVER',
      audio_route: 'AUDIO_ONLY'
    }
  })).response.status, 409);
  const mediaRoom = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-fam-tv-media-room1',
      family_id: startedSpace.payload.family_id,
      title: 'HTTP media room'
    }
  });
  assert.equal(mediaRoom.response.status, 201);
  assert.equal(mediaRoom.payload.status, 'OPEN');
  assert.equal(mediaRoom.payload.live_sfu_bound, false);
  const mediaSnapshot = await call(env, `/api/app/family/tv/rooms/snapshot?room_id=${mediaRoom.payload.room_id}`, {
    token: contributor.token
  });
  const mediaSeat = mediaSnapshot.payload.memberships.find((row) => row.family_id === startedSpace.payload.family_id);
  assert.equal(mediaSeat.status, 'ADMITTED');
  const mediaBody = {
    request_id: 'http-fam-tv-media-0001',
    room_id: mediaRoom.payload.room_id,
    membership_id: mediaSeat.membership_id,
    endpoint_role: 'TV_RECEIVER',
    audio_route: 'AUDIO_ONLY'
  };
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: invitee.token,
    body: mediaBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, request_id: 'http-fam-tv-media-miss', membership_id: 'fttvrmem-missing-00000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, request_id: 'http-fam-tv-media-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, request_id: 'http-fam-tv-media-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, request_id: 'http-fam-tv-media-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, token_material: 'secret-token'}
  })).response.status, 400);
  const mediaGrant = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: mediaBody
  });
  assert.equal(mediaGrant.response.status, 201);
  assert.equal(mediaGrant.payload.room_id, mediaRoom.payload.room_id);
  assert.equal(mediaGrant.payload.membership_id, mediaSeat.membership_id);
  assert.equal(mediaGrant.payload.endpoint_role, 'TV_RECEIVER');
  assert.equal(mediaGrant.payload.audio_route, 'AUDIO_ONLY');
  assert.equal(mediaGrant.payload.status, 'ACTIVE');
  assert.equal(Number.isSafeInteger(mediaGrant.payload.expires_at), true);
  assert.equal(mediaGrant.payload.live_sfu_bound, false);
  assert.equal(mediaGrant.payload.token_issued, false);
  assert.equal(mediaGrant.payload.unrestricted_admin, false);
  assert.equal(mediaGrant.payload.photo_attached, false);
  assert.equal(mediaGrant.payload.live_email_sent, false);
  assert.equal(mediaGrant.payload.idempotent, false);
  assert.equal(typeof mediaGrant.payload.grant_id, 'string');
  assert.equal(JSON.stringify(mediaGrant.payload).includes('token_material'), false);
  assert.equal(JSON.stringify(mediaGrant.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(mediaGrant.payload).includes('price'), false);
  const mediaReplay = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: mediaBody
  });
  assert.equal(mediaReplay.response.status, 200);
  assert.equal(mediaReplay.payload.grant_id, mediaGrant.payload.grant_id);
  assert.equal(mediaReplay.payload.token_issued, false);
  assert.equal(mediaReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: ownerToken,
    body: mediaBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaBody, request_id: 'http-fam-tv-media-0002'}
  })).response.status, 409);
  const audioBody = {
    request_id: 'http-fam-tv-audio-0001',
    grant_id: mediaGrant.payload.grant_id,
    audio_route: 'TV_OUTPUT'
  };
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: invitee.token,
    body: audioBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-miss', grant_id: 'fttvmed-missing-000000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, token_material: 'secret-token'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-bad', audio_route: 'SPEAKERS'}
  })).response.status, 400);
  const audioRoute = await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: audioBody
  });
  assert.equal(audioRoute.response.status, 201);
  assert.equal(audioRoute.payload.grant_id, mediaGrant.payload.grant_id);
  assert.equal(audioRoute.payload.room_id, mediaRoom.payload.room_id);
  assert.equal(audioRoute.payload.audio_route, 'TV_OUTPUT');
  assert.equal(audioRoute.payload.live_sfu_bound, false);
  assert.equal(audioRoute.payload.token_issued, false);
  assert.equal(audioRoute.payload.unrestricted_admin, false);
  assert.equal(audioRoute.payload.photo_attached, false);
  assert.equal(audioRoute.payload.live_email_sent, false);
  assert.equal(audioRoute.payload.idempotent, false);
  assert.equal(JSON.stringify(audioRoute.payload).includes('token_material'), false);
  assert.equal(JSON.stringify(audioRoute.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(audioRoute.payload).includes('price'), false);
  const audioReplay = await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: audioBody
  });
  assert.equal(audioReplay.response.status, 200);
  assert.equal(audioReplay.payload.grant_id, mediaGrant.payload.grant_id);
  assert.equal(audioReplay.payload.audio_route, 'TV_OUTPUT');
  assert.equal(audioReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: ownerToken,
    body: audioBody
  })).response.status, 409);
  const audioAgain = await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-0002', audio_route: 'PHONE_HEADSET'}
  });
  assert.equal(audioAgain.response.status, 201);
  assert.equal(audioAgain.payload.audio_route, 'PHONE_HEADSET');
  assert.equal(audioAgain.payload.live_sfu_bound, false);
  assert.equal(audioAgain.payload.token_issued, false);
  const mediaRevokeBody = {
    request_id: 'http-fam-tv-mrev-0001',
    grant_id: mediaGrant.payload.grant_id
  };
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: invitee.token,
    body: mediaRevokeBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, request_id: 'http-fam-tv-mrev-miss', grant_id: 'fttvmed-missing-000000000000002'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, request_id: 'http-fam-tv-mrev-hebr', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, request_id: 'http-fam-tv-mrev-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, request_id: 'http-fam-tv-mrev-live', live_sfu_bound: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, photo: 'room.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, token_material: 'secret-token'}
  })).response.status, 400);
  const mediaRevoked = await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: mediaRevokeBody
  });
  assert.equal(mediaRevoked.response.status, 201);
  assert.equal(mediaRevoked.payload.grant_id, mediaGrant.payload.grant_id);
  assert.equal(mediaRevoked.payload.room_id, mediaRoom.payload.room_id);
  assert.equal(mediaRevoked.payload.status, 'REVOKED');
  assert.equal(mediaRevoked.payload.publisher_stopped, true);
  assert.equal(mediaRevoked.payload.live_sfu_bound, false);
  assert.equal(mediaRevoked.payload.token_issued, false);
  assert.equal(mediaRevoked.payload.unrestricted_admin, false);
  assert.equal(mediaRevoked.payload.photo_attached, false);
  assert.equal(mediaRevoked.payload.live_email_sent, false);
  assert.equal(mediaRevoked.payload.idempotent, false);
  assert.equal(JSON.stringify(mediaRevoked.payload).includes('token_material'), false);
  assert.equal(JSON.stringify(mediaRevoked.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(mediaRevoked.payload).includes('price'), false);
  const mediaRevokeReplay = await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: mediaRevokeBody
  });
  assert.equal(mediaRevokeReplay.response.status, 200);
  assert.equal(mediaRevokeReplay.payload.grant_id, mediaGrant.payload.grant_id);
  assert.equal(mediaRevokeReplay.payload.status, 'REVOKED');
  assert.equal(mediaRevokeReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: ownerToken,
    body: mediaRevokeBody
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/media/revoke', {
    method: 'POST',
    token: contributor.token,
    body: {...mediaRevokeBody, request_id: 'http-fam-tv-mrev-0002'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/tv/media/audio-route', {
    method: 'POST',
    token: contributor.token,
    body: {...audioBody, request_id: 'http-fam-tv-audio-0003', audio_route: 'AUDIO_ONLY'}
  })).response.status, 409);
  const sent = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-family-invite-app-01',
      family_id: family.family_id,
      invitee_handle: 'http-invitee'
    }
  });
  assert.equal(sent.response.status, 201);
  assert.equal(sent.payload.invitee_handle, 'http-invitee');
  assert.equal(sent.payload.invitation_token, undefined);
  const outgoingList = await call(env, '/api/app/family/invitations', {token: ownerToken});
  assert.equal(outgoingList.response.status, 200);
  assert.equal(outgoingList.payload.outgoing.some((item) => item.invitation_id === sent.payload.invitation_id), true);
  assert.equal(outgoingList.payload.invitation_only, true);
  const stealInvite = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-invite-steal1',
      family_id: family.family_id,
      invitee_handle: 'http-invitee'
    }
  });
  assert.equal(stealInvite.response.status, 403);
  const inviteeList = await call(env, '/api/app/family', {token: invitee.token});
  assert.equal(inviteeList.payload.pending[0].invitation_id, sent.payload.invitation_id);
  const outgoingInvite = await call(env, `/api/app/family/invitation?invitation_id=${sent.payload.invitation_id}`, {
    token: ownerToken
  });
  assert.equal(outgoingInvite.response.status, 200);
  assert.equal(outgoingInvite.payload.invitation_token, undefined);
  const pendingInvite = await call(env, `/api/app/family/invitation?invitation_id=${sent.payload.invitation_id}`, {
    token: invitee.token
  });
  assert.equal(pendingInvite.response.status, 200);
  assert.equal((await call(env, `/api/app/family/invitation?invitation_id=${sent.payload.invitation_id}`, {token: contributor.token})).response.status, 404);
  const familyTwo = await createFamilySpace(env.DB, {
    requestId: 'http-family-create-0002',
    displayName: 'HTTP declined family'
  }, {subject: ownerSubject, ownerSubject});
  const invitationTwo = await createFamilyInvitation(env.DB, {
    requestId: 'http-family-invite-0002',
    familyId: familyTwo.family_id,
    inviteeSubject: contributorSubject,
    invitationToken: 'invtok-http-decline-0001'
  }, {subject: ownerSubject, ownerSubject});
  const stealDecline = await call(env, '/api/app/family/invitations/decline', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-family-steal-d-0001', invitation_id: invitationTwo.invitation_id}
  });
  assert.equal(stealDecline.response.status, 404);
  const declinedInvite = await call(env, '/api/app/family/invitations/decline', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-family-decline-0001', invitation_id: invitationTwo.invitation_id}
  });
  assert.equal(declinedInvite.response.status, 200);
  assert.equal(declinedInvite.payload.status, 'DECLINED');
  const invitations = await call(env, '/api/app/family/invitations', {token: contributor.token});
  assert.equal(invitations.response.status, 200);
  assert.equal(invitations.payload.invitation_only, true);
  const spaceDetail = await call(env, `/api/app/family/space?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(spaceDetail.response.status, 200);
  assert.equal(spaceDetail.payload.faith_inferred, false);
  assert.equal((await call(env, '/api/app/family/space', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/space?family_id=family-missing-0000000001', {token: contributor.token})).response.status, 404);
  const tree = await call(env, `/api/app/family/tree?family_id=${family.family_id}`, {token: contributor.token});
  assert.equal(tree.response.status, 200);
  assert.equal(tree.payload.state, 'empty');
  const person = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-person-0001',
      family_id: family.family_id,
      display_name: 'HTTP relative'
    }
  });
  assert.equal(person.response.status, 201);
  const treeReady = await call(env, `/api/app/family/tree?family_id=${family.family_id}`, {token: contributor.token});
  assert.equal(treeReady.response.status, 200);
  assert.equal(treeReady.payload.state, 'ready');
  const personDetail = await call(env, `/api/app/family/person?person_id=${person.payload.person_id}`, {
    token: contributor.token
  });
  assert.equal(personDetail.response.status, 200);
  assert.equal(personDetail.payload.faith_inferred, false);
  assert.equal((await call(env, '/api/app/family/person?person_id=family-person-missing-000001', {token: contributor.token})).response.status, 404);
  const event = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-event-00001',
      family_id: family.family_id,
      title: 'HTTP gathering',
      starts_at: Math.floor(Date.now() / 1000) + 86400
    }
  });
  assert.equal(event.response.status, 201);
  const calendarReady = await call(env, `/api/app/family/calendar?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(calendarReady.response.status, 200);
  assert.equal(calendarReady.payload.state, 'ready');
  const eventDetail = await call(env, `/api/app/family/event?event_id=${event.payload.event_id}`, {
    token: contributor.token
  });
  assert.equal(eventDetail.response.status, 200);
  assert.equal(eventDetail.payload.title, 'HTTP gathering');
  const forumEmpty = await call(env, `/api/app/family/forum?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(forumEmpty.response.status, 200);
  assert.equal(forumEmpty.payload.state, 'empty');
  const post = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-forum-00001',
      family_id: family.family_id,
      title: 'HTTP welcome',
      body_text: 'A private family note.'
    }
  });
  assert.equal(post.response.status, 201);
  const forumReady = await call(env, `/api/app/family/forum?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(forumReady.response.status, 200);
  assert.equal(forumReady.payload.state, 'ready');
  const postDetail = await call(env, `/api/app/family/post?post_id=${post.payload.post_id}`, {
    token: contributor.token
  });
  assert.equal(postDetail.response.status, 200);
  assert.equal(postDetail.payload.title, 'HTTP welcome');
  const rsvp = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-rsvp-00001',
      family_id: family.family_id,
      event_id: event.payload.event_id,
      response: 'YES'
    }
  });
  assert.equal(rsvp.response.status, 201);
  assert.equal(rsvp.payload.response, 'YES');
  const rsvpDetail = await call(env, `/api/app/family/rsvp?rsvp_id=${rsvp.payload.rsvp_id}`, {
    token: contributor.token
  });
  assert.equal(rsvpDetail.response.status, 200);
  assert.equal(rsvpDetail.payload.response, 'YES');
  assert.equal((await call(env, '/api/app/family/rsvp?rsvp_id=family-rsvp-missing-0000001', {token: contributor.token})).response.status, 404);
  const secondEvent = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-event-00002',
      family_id: family.family_id,
      title: 'HTTP second gathering',
      starts_at: Math.floor(Date.now() / 1000) + 172800
    }
  });
  const rsvpNo = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-rsvp-00002',
      family_id: family.family_id,
      event_id: secondEvent.payload.event_id,
      response: 'NO'
    }
  });
  assert.equal(rsvpNo.response.status, 201);
  assert.equal(rsvpNo.payload.response, 'NO');
  const rsvpNoDetail = await call(env, `/api/app/family/rsvp?rsvp_id=${rsvpNo.payload.rsvp_id}`, {
    token: contributor.token
  });
  assert.equal(rsvpNoDetail.response.status, 200);
  assert.equal(rsvpNoDetail.payload.response, 'NO');
  const secondPerson = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-person-0002',
      family_id: family.family_id,
      display_name: 'HTTP sibling'
    }
  });
  const relationship = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-rel-00001',
      family_id: family.family_id,
      person_a_id: person.payload.person_id,
      person_b_id: secondPerson.payload.person_id,
      relationship_type: 'SIBLING_OF'
    }
  });
  assert.equal(relationship.response.status, 201);
  const comment = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-cmt-00001',
      family_id: family.family_id,
      post_id: post.payload.post_id,
      body_text: 'HTTP family reply'
    }
  });
  assert.equal(comment.response.status, 201);
  const relationshipDetail = await call(
    env,
    `/api/app/family/relationship?relationship_id=${relationship.payload.relationship_id}`,
    {token: contributor.token}
  );
  assert.equal(relationshipDetail.response.status, 200);
  assert.equal(relationshipDetail.payload.relationship_type, 'SIBLING_OF');
  const commentDetail = await call(
    env,
    `/api/app/family/comment?comment_id=${comment.payload.comment_id}`,
    {token: contributor.token}
  );
  assert.equal(commentDetail.response.status, 200);
  assert.equal(commentDetail.payload.body_text, 'HTTP family reply');
  assert.equal((await call(env, '/api/app/family/relationship?relationship_id=family-rel-missing-00000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/comment?comment_id=family-cmt-missing-00000001', {token: contributor.token})).response.status, 404);
  const emptyReunions = await call(env, `/api/app/family/reunions?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyReunions.response.status, 200);
  assert.equal(emptyReunions.payload.state, 'empty');
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reunion-0001',
      family_id: family.family_id,
      title: 'HTTP summer reunion'
    }
  });
  assert.equal(reunion.response.status, 201);
  assert.equal(reunion.payload.title, 'HTTP summer reunion');
  assert.equal(reunion.payload.faith_inferred, false);
  const reunionDetail = await call(env, `/api/app/family/reunion?reunion_id=${reunion.payload.reunion_id}`, {
    token: contributor.token
  });
  assert.equal(reunionDetail.response.status, 200);
  assert.equal(reunionDetail.payload.status, 'PLANNING');
  const listedReunions = await call(env, `/api/app/family/reunions?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedReunions.payload.state, 'ready');
  const proposal = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-loc-0001',
      reunion_id: reunion.payload.reunion_id,
      location_label: 'HTTP lakeside'
    }
  });
  assert.equal(proposal.response.status, 201);
  assert.equal(proposal.payload.location_label, 'HTTP lakeside');
  const proposalDetail = await call(
    env,
    `/api/app/family/reunions/location?proposal_id=${proposal.payload.proposal_id}`,
    {token: contributor.token}
  );
  assert.equal(proposalDetail.response.status, 200);
  const vote = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-vote-0001',
      proposal_id: proposal.payload.proposal_id,
      vote_value: 'FOR'
    }
  });
  assert.equal(vote.response.status, 201);
  assert.equal(vote.payload.vote_value, 'FOR');
  const voteDetail = await call(env, `/api/app/family/reunions/vote?vote_id=${vote.payload.vote_id}`, {
    token: contributor.token
  });
  assert.equal(voteDetail.response.status, 200);
  const reunionRsvp = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-rsvp-0001',
      reunion_id: reunion.payload.reunion_id,
      response: 'YES'
    }
  });
  assert.equal(reunionRsvp.response.status, 201);
  assert.equal(reunionRsvp.payload.response, 'YES');
  const reunionRsvpDetail = await call(
    env,
    `/api/app/family/reunions/rsvp?rsvp_id=${reunionRsvp.payload.rsvp_id}`,
    {token: contributor.token}
  );
  assert.equal(reunionRsvpDetail.response.status, 200);
  const emptyExpenses = await call(
    env,
    `/api/app/family/reunions/expenses?reunion_id=${reunion.payload.reunion_id}`,
    {token: contributor.token}
  );
  assert.equal(emptyExpenses.response.status, 200);
  assert.equal(emptyExpenses.payload.state, 'empty');
  assert.equal(emptyExpenses.payload.charged, false);
  assert.equal(emptyExpenses.payload.payment_moved, false);
  const expense = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-exp-0001',
      reunion_id: reunion.payload.reunion_id,
      label: 'HTTP picnic food',
      amount_cents: 1000,
      currency_code: 'USD'
    }
  });
  assert.equal(expense.response.status, 201);
  assert.equal(expense.payload.label, 'HTTP picnic food');
  assert.equal(expense.payload.status, 'RECORDED');
  assert.equal(expense.payload.charged, false);
  assert.equal(expense.payload.live_payment, false);
  assert.equal(expense.payload.payment_moved, false);
  assert.equal(expense.payload.faith_inferred, false);
  const expenseDetail = await call(
    env,
    `/api/app/family/reunions/expense?expense_id=${expense.payload.expense_id}`,
    {token: contributor.token}
  );
  assert.equal(expenseDetail.response.status, 200);
  assert.equal(expenseDetail.payload.amount_cents, 1000);
  const listedExpenses = await call(
    env,
    `/api/app/family/reunions/expenses?reunion_id=${reunion.payload.reunion_id}`,
    {token: contributor.token}
  );
  assert.equal(listedExpenses.payload.state, 'ready');
  const distributed = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-exp-dist-0001',
      expense_id: expense.payload.expense_id
    }
  });
  assert.equal(distributed.response.status, 201);
  assert.equal(distributed.payload.status, 'DISTRIBUTED');
  assert.equal(distributed.payload.shares.length, 1);
  assert.equal(distributed.payload.shares[0].share_cents, 1000);
  assert.equal(distributed.payload.shares[0].self, true);
  assert.equal('account_subject' in distributed.payload.shares[0], false);
  assert.equal(distributed.payload.charged, false);
  assert.equal(distributed.payload.payment_moved, false);
  const distributedDetail = await call(
    env,
    `/api/app/family/reunions/expense?expense_id=${expense.payload.expense_id}`,
    {token: contributor.token}
  );
  assert.equal(distributedDetail.response.status, 200);
  assert.equal(distributedDetail.payload.status, 'DISTRIBUTED');
  const expenseLedgerQuery = `reunion_id=${reunion.payload.reunion_id}`;
  assert.equal((await call(env, '/api/app/family/reunions/expenses/ledger', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}`, {
    token: invitee.token
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/reunions/expenses/ledger?reunion_id=short', {
    token: contributor.token
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunions/expenses/ledger?reunion_id=fam-reu-missing-reunion-000001', {
    token: contributor.token
  })).response.status, 404);
  assert.equal((await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}&foo=1`, {
    token: contributor.token
  })).response.status, 404);
  assert.equal((await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}&storefront_key=HEBREW_JEWISH`, {
    token: contributor.token
  })).response.status, 403);
  assert.equal((await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}&payment_executed=true`, {
    token: contributor.token
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}&live_email_sent=true`, {
    token: contributor.token
  })).response.status, 400);
  const expenseLedger = await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}`, {
    token: contributor.token
  });
  assert.equal(expenseLedger.response.status, 200);
  assert.equal(expenseLedger.payload.state, 'ready');
  assert.equal(expenseLedger.payload.cents_hidden, true);
  assert.equal(expenseLedger.payload.charged, false);
  assert.equal(expenseLedger.payload.live_payment, false);
  assert.equal(expenseLedger.payload.payment_moved, false);
  assert.equal(expenseLedger.payload.faith_inferred, false);
  assert.equal(expenseLedger.payload.items.some((item) => (
    item.expense_id === expense.payload.expense_id
    && item.label === 'HTTP picnic food'
    && item.status === 'DISTRIBUTED'
  )), true);
  assert.equal(JSON.stringify(expenseLedger.payload).includes('amount_cents'), false);
  assert.equal(JSON.stringify(expenseLedger.payload).includes('currency'), false);
  assert.equal(JSON.stringify(expenseLedger.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(expenseLedger.payload).includes('1000'), false);
  const ownerExpenseLedger = await call(env, `/api/app/family/reunions/expenses/ledger?${expenseLedgerQuery}`, {
    token: ownerToken
  });
  assert.equal(ownerExpenseLedger.response.status, 200);
  assert.equal(ownerExpenseLedger.payload.cents_hidden, true);
  assert.equal((await call(env, '/api/app/family/reunions/expenses', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunions/expense', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunions/expense?expense_id=fam-exp-missing-expense-000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-exp-eur-0001',
      reunion_id: reunion.payload.reunion_id,
      label: 'HTTP euro picnic',
      amount_cents: 1000,
      currency_code: 'EUR'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunions/expenses/distribute?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-exp-dist-0002',
      expense_id: expense.payload.expense_id
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-exp-dist-0003',
      expense_id: expense.payload.expense_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/reunion', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunion?reunion_id=fam-reu-missing-reunion-00001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/reunions', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/reunions/locations?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-reu-loc-0002',
      reunion_id: reunion.payload.reunion_id,
      location_label: 'HTTP extra'
    }
  })).response.status, 404);
  const emptyProposals = await call(env, `/api/app/family/proposals?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyProposals.response.status, 200);
  assert.equal(emptyProposals.payload.state, 'empty');
  const familyProposal = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-proposal-0001',
      family_id: family.family_id,
      title: 'HTTP shared cookbook',
      body_summary: 'Collect recipes from each branch for a private family book.'
    }
  });
  assert.equal(familyProposal.response.status, 201);
  assert.equal(familyProposal.payload.title, 'HTTP shared cookbook');
  assert.equal(familyProposal.payload.status, 'OPEN');
  assert.equal(familyProposal.payload.faith_inferred, false);
  assert.equal(familyProposal.payload.self, true);
  assert.equal('submitted_by_subject' in familyProposal.payload, false);
  const familyProposalDetail = await call(
    env,
    `/api/app/family/proposal?proposal_id=${familyProposal.payload.proposal_id}`,
    {token: contributor.token}
  );
  assert.equal(familyProposalDetail.response.status, 200);
  assert.equal(familyProposalDetail.payload.body_summary, 'Collect recipes from each branch for a private family book.');
  const listedProposals = await call(env, `/api/app/family/proposals?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedProposals.payload.state, 'ready');
  assert.equal((await call(env, '/api/app/family/proposals', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/proposal', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/proposal?proposal_id=fam-prop-missing-proposal-0001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-proposal-0002',
      family_id: family.family_id,
      title: 'HTTP empty summary',
      body_summary: ''
    }
  })).response.status, 400);
  const emptyArchive = await call(env, `/api/app/family/archive?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyArchive.response.status, 200);
  assert.equal(emptyArchive.payload.state, 'empty');
  assert.equal(emptyArchive.payload.file_uploaded, false);
  const archiveRecord = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-archive-0001',
      family_id: family.family_id,
      record_type: 'MARRIAGE',
      title: 'HTTP marriage note',
      note: 'Recorded from family memory.'
    }
  });
  assert.equal(archiveRecord.response.status, 201);
  assert.equal(archiveRecord.payload.record_type, 'MARRIAGE');
  assert.equal(archiveRecord.payload.file_uploaded, false);
  assert.equal(archiveRecord.payload.live_storage, false);
  assert.equal(archiveRecord.payload.faith_inferred, false);
  assert.equal('object_key' in archiveRecord.payload, false);
  const archiveDetail = await call(
    env,
    `/api/app/family/archive/record?record_id=${archiveRecord.payload.record_id}`,
    {token: contributor.token}
  );
  assert.equal(archiveDetail.response.status, 200);
  assert.equal(archiveDetail.payload.title, 'HTTP marriage note');
  const listedArchive = await call(env, `/api/app/family/archive?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedArchive.payload.state, 'ready');
  assert.equal((await call(env, '/api/app/family/archive', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/archive/record', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/archive/record?record_id=fam-arch-missing-record-000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-archive-photo',
      family_id: family.family_id,
      record_type: 'PHOTO',
      title: 'HTTP photo',
      note: 'Would require file bytes.'
    }
  })).response.status, 400);
  const diploma = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-archive-diploma',
      family_id: family.family_id,
      record_type: 'DIPLOMA',
      title: 'HTTP diploma note',
      note: 'Recorded from family memory.'
    }
  });
  assert.equal(diploma.response.status, 201);
  assert.equal(diploma.payload.record_type, 'DIPLOMA');
  assert.equal(diploma.payload.file_uploaded, false);
  assert.equal(diploma.payload.live_storage, false);
  assert.equal('object_key' in diploma.payload, false);
  const diplomaDetail = await call(
    env,
    `/api/app/family/archive/record?record_id=${diploma.payload.record_id}`,
    {token: contributor.token}
  );
  assert.equal(diplomaDetail.response.status, 200);
  assert.equal(diplomaDetail.payload.title, 'HTTP diploma note');
  const archiveTypeQuery = `family_id=${family.family_id}&record_type=DIPLOMA`;
  assert.equal((await call(env, '/api/app/family/archive/by-type', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}`, {
    token: invitee.token
  })).response.status, 403);
  assert.equal((await call(env, `/api/app/family/archive/by-type?family_id=short&record_type=DIPLOMA`, {
    token: contributor.token
  })).response.status, 404);
  assert.equal((await call(env, `/api/app/family/archive/by-type?family_id=${family.family_id}&record_type=PHOTO`, {
    token: contributor.token
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/archive/by-type?family_id=${family.family_id}&record_type=PUBLISHED`, {
    token: contributor.token
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}&foo=1`, {
    token: contributor.token
  })).response.status, 404);
  assert.equal((await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}&storefront_key=HEBREW_JEWISH`, {
    token: contributor.token
  })).response.status, 403);
  assert.equal((await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}&object_key=photos/diploma.jpg`, {
    token: contributor.token
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}&live_email_sent=true`, {
    token: contributor.token
  })).response.status, 400);
  const diplomaType = await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}`, {
    token: contributor.token
  });
  assert.equal(diplomaType.response.status, 200);
  assert.equal(diplomaType.payload.state, 'ready');
  assert.equal(diplomaType.payload.record_type, 'DIPLOMA');
  assert.equal(diplomaType.payload.file_uploaded, false);
  assert.equal(diplomaType.payload.live_storage, false);
  assert.equal(diplomaType.payload.faith_inferred, false);
  assert.equal(diplomaType.payload.items.length, 1);
  assert.equal(diplomaType.payload.items[0].record_id, diploma.payload.record_id);
  assert.equal(diplomaType.payload.items[0].title, 'HTTP diploma note');
  assert.equal(diplomaType.payload.items[0].self, true);
  assert.equal(JSON.stringify(diplomaType.payload).includes('object_key'), false);
  assert.equal(JSON.stringify(diplomaType.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(diplomaType.payload).includes('HTTP marriage note'), false);
  const ownerDiplomaType = await call(env, `/api/app/family/archive/by-type?${archiveTypeQuery}`, {
    token: ownerToken
  });
  assert.equal(ownerDiplomaType.response.status, 200);
  assert.equal(ownerDiplomaType.payload.items[0].record_id, diploma.payload.record_id);
  const householdList = await call(
    env,
    `/api/app/family/households?family_id=${family.family_id}&page=1&page_size=50`,
    {token: contributor.token}
  );
  assert.equal(householdList.response.status, 200);
  assert.equal(householdList.payload.household_contract_available, true);
  assert.equal(householdList.payload.scope_kind, 'HOUSEHOLD');
  assert.equal(householdList.payload.pagination.total, 1);
  assert.equal(householdList.payload.pagination.has_more, false);
  assert.equal(householdList.payload.items.length, 1);
  const householdId = householdList.payload.items[0].household_id;
  assert.match(householdId, /^household-[a-f0-9]{32}$/);
  const repeatedHouseholdList = await call(
    env,
    `/api/app/family/households?family_id=${family.family_id}&page=1&page_size=50`,
    {token: contributor.token}
  );
  assert.equal(repeatedHouseholdList.payload.items[0].household_id, householdId);
  const householdQuery = `family_id=${family.family_id}&household_id=${householdId}`;
  const householdDetail = await call(env, `/api/app/family/household?${householdQuery}`, {
    token: contributor.token
  });
  assert.equal(householdDetail.response.status, 200);
  assert.equal(householdDetail.payload.family.membership_id, accepted.payload.membership_id);
  assert.equal(householdDetail.payload.family.family_id, family.family_id);
  assert.equal('account_subject' in householdDetail.payload.family, false);
  const householdEventBody = {
    request_id: 'http-family-household-event-0001',
    family_id: family.family_id,
    household_id: householdId,
    title: 'Private household supper',
    starts_at: Math.floor(Date.now() / 1000) + 259200,
    timezone: 'America/New_York'
  };
  const householdEvent = await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: householdEventBody
  });
  assert.equal(householdEvent.response.status, 201);
  assert.equal(householdEvent.payload.family_id, family.family_id);
  assert.equal(householdEvent.payload.household_id, householdId);
  assert.equal(householdEvent.payload.scope_kind, 'HOUSEHOLD');
  assert.equal(householdEvent.payload.privacy_visibility, 'PRIVATE');
  assert.equal(householdEvent.payload.visibility, 'FAMILY_ONLY');
  assert.equal(householdEvent.payload.public, false);
  assert.equal(householdEvent.payload.notification_sent, false);
  assert.equal(householdEvent.payload.invitation_sent, false);
  assert.equal(householdEvent.payload.rsvp_count, 0);
  assert.equal(householdEvent.payload.idempotent, false);
  assert.equal('content_hash' in householdEvent.payload, false);
  assert.equal(JSON.stringify(householdEvent.payload).includes(contributorSubject), false);
  const householdEventReplay = await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: householdEventBody
  });
  assert.equal(householdEventReplay.response.status, 200);
  assert.equal(householdEventReplay.payload.event_id, householdEvent.payload.event_id);
  assert.equal(householdEventReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdEventBody, title: 'Conflicting household event'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdEventBody, request_id: 'http-family-household-event-wrong', household_id: 'household-not-authorized-0000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdEventBody, request_id: 'http-family-household-event-extra', account_subject: contributorSubject}
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/household/calendar?${householdQuery}`, {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdEventBody, request_id: 'http-family-household-event-query'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/household/calendar', {
    method: 'POST',
    token: invitee.token,
    origin: false,
    body: {...householdEventBody, request_id: 'http-family-household-event-other'}
  })).response.status, 404);
  const householdCalendar = await call(
    env,
    `/api/app/family/household/calendar?${householdQuery}&page=1&page_size=100`,
    {token: contributor.token}
  );
  assert.equal(householdCalendar.response.status, 200);
  assert.equal(householdCalendar.payload.items[0].rsvp_count, 1);
  assert.equal('rsvps' in householdCalendar.payload.items[0], false);
  assert.equal(JSON.stringify(householdCalendar.payload).includes(contributorSubject), false);
  const householdMembers = await call(
    env,
    `/api/app/family/household/members?${householdQuery}&page=1&page_size=100`,
    {token: contributor.token}
  );
  assert.equal(householdMembers.response.status, 200);
  assert.equal(householdMembers.payload.items.length, 2);
  assert.equal(householdMembers.payload.relationships.length, 1);
  assert.equal('linked_account_subject' in householdMembers.payload.items[0], false);
  assert.equal('notes' in householdMembers.payload.items[0], false);
  assert.equal(JSON.stringify(householdMembers.payload).includes(contributorSubject), false);
  const householdMemories = await call(
    env,
    `/api/app/family/household/memories?${householdQuery}&page=1&page_size=1`,
    {token: contributor.token}
  );
  assert.equal(householdMemories.response.status, 200);
  assert.equal(householdMemories.payload.items.length, 1);
  assert.equal(householdMemories.payload.pagination.total, 2);
  assert.equal(householdMemories.payload.pagination.has_more, true);
  assert.equal('uploaded_by_subject' in householdMemories.payload.items[0], false);
  assert.equal('object_key' in householdMemories.payload.items[0], false);
  const householdMemoriesPageTwo = await call(
    env,
    `/api/app/family/household/memories?${householdQuery}&page=2&page_size=1`,
    {token: contributor.token}
  );
  assert.equal(householdMemoriesPageTwo.response.status, 200);
  assert.equal(householdMemoriesPageTwo.payload.pagination.has_more, false);
  assert.notEqual(
    householdMemories.payload.items[0].record_id,
    householdMemoriesPageTwo.payload.items[0].record_id
  );
  const householdMemoryBody = {
    request_id: 'http-family-household-memory-0001',
    family_id: family.family_id,
    household_id: householdId,
    title: 'Graduation day',
    note: 'We celebrated together after the ceremony.'
  };
  const createdHouseholdMemory = await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: householdMemoryBody
  });
  assert.equal(createdHouseholdMemory.response.status, 201);
  assert.equal(createdHouseholdMemory.payload.family_id, family.family_id);
  assert.equal(createdHouseholdMemory.payload.household_id, householdId);
  assert.equal(createdHouseholdMemory.payload.record_type, 'ACCOMPLISHMENT');
  assert.equal(createdHouseholdMemory.payload.person_id, null);
  assert.equal(createdHouseholdMemory.payload.person_name, null);
  assert.equal(createdHouseholdMemory.payload.self, true);
  assert.equal(createdHouseholdMemory.payload.metadata_only, true);
  assert.equal(createdHouseholdMemory.payload.privacy_visibility, 'PRIVATE');
  assert.equal(createdHouseholdMemory.payload.public, false);
  assert.equal(createdHouseholdMemory.payload.file_uploaded, false);
  assert.equal(createdHouseholdMemory.payload.live_storage, false);
  assert.equal(createdHouseholdMemory.payload.notification_sent, false);
  assert.equal(createdHouseholdMemory.payload.invitation_sent, false);
  assert.equal(createdHouseholdMemory.payload.faith_inferred, false);
  assert.equal(createdHouseholdMemory.payload.idempotent, false);
  assert.equal('uploaded_by_subject' in createdHouseholdMemory.payload, false);
  assert.equal('object_key' in createdHouseholdMemory.payload, false);
  assert.equal('content_hash' in createdHouseholdMemory.payload, false);
  assert.equal(JSON.stringify(createdHouseholdMemory.payload).includes(contributorSubject), false);
  const replayedHouseholdMemory = await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: householdMemoryBody
  });
  assert.equal(replayedHouseholdMemory.response.status, 200);
  assert.equal(replayedHouseholdMemory.payload.record_id, createdHouseholdMemory.payload.record_id);
  assert.equal(replayedHouseholdMemory.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdMemoryBody, note: 'Conflicting retry.'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {
      ...householdMemoryBody,
      request_id: 'http-family-household-memory-wrong',
      household_id: 'household-not-authorized-0000000001'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {
      ...householdMemoryBody,
      request_id: 'http-family-household-memory-extra',
      record_type: 'PHOTO'
    }
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/family/household/memories?${householdQuery}`, {
    method: 'POST',
    token: contributor.token,
    origin: false,
    body: {...householdMemoryBody, request_id: 'http-family-household-memory-query'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/family/household/memories', {
    method: 'POST',
    token: invitee.token,
    origin: false,
    body: {...householdMemoryBody, request_id: 'http-family-household-memory-other'}
  })).response.status, 404);
  const householdMemoriesAfterCreate = await call(
    env,
    `/api/app/family/household/memories?${householdQuery}&page=1&page_size=100`,
    {token: contributor.token}
  );
  assert.equal(householdMemoriesAfterCreate.response.status, 200);
  assert.equal(householdMemoriesAfterCreate.payload.pagination.total, 3);
  assert.equal(householdMemoriesAfterCreate.payload.items.some((item) => (
    item.record_id === createdHouseholdMemory.payload.record_id
      && item.record_type === 'ACCOMPLISHMENT'
      && item.metadata_only === true
  )), true);
  assert.equal((await call(
    env,
    `/api/app/family/household?family_id=${family.family_id}&household_id=household-not-authorized-0000000001`,
    {token: contributor.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/family/households?family_id=${family.family_id}`,
    {token: invitee.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/family/household/calendar?${householdQuery}`
  )).response.status, 401);
  assert.equal((await call(
    env,
    `/api/app/family/households?family_id=${family.family_id}&page=0`,
    {token: contributor.token}
  )).response.status, 400);
  assert.equal((await call(
    env,
    `/api/app/family/household?${householdQuery}&subject=another-account`,
    {token: contributor.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-archive-video',
      family_id: family.family_id,
      record_type: 'VIDEO',
      title: 'HTTP video',
      note: 'Would require file bytes.'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/media', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/media/item', {token: contributor.token})).response.status, 400);
  const emptyMedia = await call(env, `/api/app/family/media?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyMedia.response.status, 200);
  assert.equal(emptyMedia.payload.state, 'empty');
  const photoMedia = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-media-photo',
      family_id: family.family_id,
      media_kind: 'PHOTO',
      title: 'HTTP photograph caption',
      note: 'Metadata only. No file is uploaded.'
    }
  });
  assert.equal(photoMedia.response.status, 201);
  assert.equal(photoMedia.payload.media_kind, 'PHOTO');
  assert.equal(photoMedia.payload.file_uploaded, false);
  assert.equal(photoMedia.payload.live_storage, false);
  assert.equal('object_key' in photoMedia.payload, false);
  assert.equal((await call(env, '/api/app/family/media', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-media-bytes',
      family_id: family.family_id,
      media_kind: 'PHOTO',
      title: 'HTTP photo bytes',
      note: 'Would require file bytes.',
      file: 'binary'
    }
  })).response.status, 400);
  const youtubeMedia = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-media-youtube',
      family_id: family.family_id,
      media_kind: 'YOUTUBE_UNLISTED',
      title: 'HTTP unlisted film',
      note: 'Private or unlisted id only.',
      youtube_video_id: 'UnlstVid_01'
    }
  });
  assert.equal(youtubeMedia.response.status, 201);
  assert.equal(youtubeMedia.payload.youtube_video_id, 'UnlstVid_01');
  assert.equal(youtubeMedia.payload.listing_status, 'UNLISTED');
  assert.equal(youtubeMedia.payload.embed_src, 'https://www.youtube-nocookie.com/embed/UnlstVid_01');
  const youtubeDetail = await call(
    env,
    `/api/app/family/media/item?media_id=${youtubeMedia.payload.media_id}`,
    {token: contributor.token}
  );
  assert.equal(youtubeDetail.response.status, 200);
  assert.equal(youtubeDetail.payload.title, 'HTTP unlisted film');
  assert.equal((await call(env, '/api/app/family/media', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-media-public',
      family_id: family.family_id,
      media_kind: 'YOUTUBE_UNLISTED',
      title: 'HTTP public film',
      note: 'Refused',
      youtube_video_id: 'UnlstVid_02',
      listing_status: 'PUBLIC'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/media', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-media-hebrew',
      family_id: family.family_id,
      media_kind: 'PHOTO',
      title: 'HTTP hebrew media',
      note: 'Refused',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/family/media/item?media_id=fam-media-missing-item-00000001', {
    token: contributor.token
  })).response.status, 404);
  const emptyOccasions = await call(env, `/api/app/family/occasions?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyOccasions.response.status, 200);
  assert.equal(emptyOccasions.payload.state, 'empty');
  const birthday = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-occ-bday',
      family_id: family.family_id,
      person_id: person.payload.person_id,
      occasion_kind: 'BIRTHDAY',
      occurs_on: '2026-04-12'
    }
  });
  assert.equal(birthday.response.status, 201);
  assert.equal(birthday.payload.occasion_kind, 'BIRTHDAY');
  assert.equal(birthday.payload.channel, 'IN_APP');
  assert.equal(birthday.payload.live_email_sent, false);
  assert.equal(birthday.payload.live_push_sent, false);
  const birthdayDetail = await call(
    env,
    `/api/app/family/occasions/item?notice_id=${birthday.payload.notice_id}`,
    {token: contributor.token}
  );
  assert.equal(birthdayDetail.response.status, 200);
  assert.equal(birthdayDetail.payload.occurs_on, '2026-04-12');
  assert.equal((await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-occ-email',
      family_id: family.family_id,
      person_id: person.payload.person_id,
      occasion_kind: 'ANNIVERSARY',
      occurs_on: '2026-06-01',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/occasions', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/occasions/item', {token: contributor.token})).response.status, 400);
  const emptyMemorials = await call(env, `/api/app/family/memorials?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyMemorials.response.status, 200);
  assert.equal(emptyMemorials.payload.state, 'empty');
  assert.equal(emptyMemorials.payload.memorial, true);
  assert.equal(emptyMemorials.payload.file_uploaded, false);
  assert.equal((await call(env, '/api/app/family/memorials', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/memorial', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/memorial?person_id=family-person-missing-000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, `/api/app/family/memorial?person_id=${person.payload.person_id}`, {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/people', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-person-invalid',
      family_id: family.family_id,
      display_name: 'HTTP invalid living status',
      living_status: 'PHOTO'
    }
  })).response.status, 400);
  const memorialPerson = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-person-deceased',
      family_id: family.family_id,
      display_name: 'HTTP remembered relative',
      living_status: 'DECEASED'
    }
  });
  assert.equal(memorialPerson.response.status, 201);
  assert.equal(memorialPerson.payload.living_status, 'DECEASED');
  assert.equal(memorialPerson.payload.faith_inferred, false);
  const memorialDetail = await call(
    env,
    `/api/app/family/memorial?person_id=${memorialPerson.payload.person_id}`,
    {token: contributor.token}
  );
  assert.equal(memorialDetail.response.status, 200);
  assert.equal(memorialDetail.payload.display_name, 'HTTP remembered relative');
  assert.equal(memorialDetail.payload.living_status, 'DECEASED');
  assert.equal(memorialDetail.payload.memorial, true);
  assert.equal(memorialDetail.payload.file_uploaded, false);
  assert.equal(memorialDetail.payload.live_storage, false);
  assert.equal('linked_account_subject' in memorialDetail.payload, false);
  const listedMemorials = await call(env, `/api/app/family/memorials?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedMemorials.payload.state, 'ready');
  assert.equal(listedMemorials.payload.items.some((item) => item.person_id === memorialPerson.payload.person_id), true);
  assert.equal(listedMemorials.payload.items.some((item) => item.person_id === person.payload.person_id), false);
  const listedTimelines = await call(env, `/api/app/family/timelines?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedTimelines.response.status, 200);
  assert.equal(listedTimelines.payload.state, 'empty');
  assert.equal(listedTimelines.payload.file_uploaded, false);
  const emptyTimeline = await call(
    env,
    `/api/app/family/timeline?person_id=${memorialPerson.payload.person_id}`,
    {token: contributor.token}
  );
  assert.equal(emptyTimeline.response.status, 200);
  assert.equal(emptyTimeline.payload.state, 'empty');
  assert.equal(emptyTimeline.payload.file_uploaded, false);
  assert.equal((await call(env, '/api/app/family/timelines', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/timeline', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/timeline?person_id=family-person-missing-000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/timeline', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-timeline-0001',
      family_id: family.family_id,
      record_type: 'CERTIFICATE',
      title: 'HTTP missing person',
      note: 'Would need a person.'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/timeline', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-timeline-photo',
      family_id: family.family_id,
      person_id: memorialPerson.payload.person_id,
      record_type: 'PHOTO',
      title: 'HTTP timeline photo',
      note: 'Would require file bytes.'
    }
  })).response.status, 400);
  const timelineEvent = await call(env, '/api/app/family/timeline', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-timeline-0002',
      family_id: family.family_id,
      person_id: memorialPerson.payload.person_id,
      record_type: 'CERTIFICATE',
      title: 'HTTP service certificate',
      note: 'Recorded from family memory.'
    }
  });
  assert.equal(timelineEvent.response.status, 201);
  assert.equal(timelineEvent.payload.record_type, 'CERTIFICATE');
  assert.equal(timelineEvent.payload.person_id, memorialPerson.payload.person_id);
  assert.equal(timelineEvent.payload.file_uploaded, false);
  assert.equal(timelineEvent.payload.live_storage, false);
  assert.equal('object_key' in timelineEvent.payload, false);
  const timelineDetail = await call(
    env,
    `/api/app/family/timeline?person_id=${memorialPerson.payload.person_id}`,
    {token: contributor.token}
  );
  assert.equal(timelineDetail.response.status, 200);
  assert.equal(timelineDetail.payload.state, 'ready');
  assert.equal(timelineDetail.payload.items.some((item) => item.record_id === timelineEvent.payload.record_id), true);
  const listedTimelinesReady = await call(env, `/api/app/family/timelines?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedTimelinesReady.payload.state, 'ready');
  assert.equal(listedTimelinesReady.payload.items.some((item) => item.person_id === memorialPerson.payload.person_id), true);
  const emptyBallots = await call(env, `/api/app/family/ballots?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(emptyBallots.response.status, 200);
  assert.equal(emptyBallots.payload.state, 'empty');
  assert.equal(emptyBallots.payload.six_month, true);
  assert.equal((await call(env, '/api/app/family/ballots', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/ballot', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/ballot?ballot_id=fam-bal-missing-ballot-000000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-0001',
      family_id: family.family_id,
      title: 'HTTP empty proposals',
      proposal_ids: []
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-0002',
      family_id: family.family_id,
      title: 'HTTP unknown proposal',
      proposal_ids: ['fam-prop-missing-proposal-000001']
    }
  })).response.status, 404);
  const ballot = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-0003',
      family_id: family.family_id,
      title: 'HTTP midyear ballot',
      proposal_ids: [familyProposal.payload.proposal_id]
    }
  });
  assert.equal(ballot.response.status, 201);
  assert.equal(ballot.payload.status, 'OPEN');
  assert.equal(ballot.payload.six_month, true);
  assert.equal(ballot.payload.faith_inferred, false);
  const ballotDetail = await call(
    env,
    `/api/app/family/ballot?ballot_id=${ballot.payload.ballot_id}`,
    {token: contributor.token}
  );
  assert.equal(ballotDetail.response.status, 200);
  assert.equal(ballotDetail.payload.title, 'HTTP midyear ballot');
  const listedBallots = await call(env, `/api/app/family/ballots?family_id=${family.family_id}`, {
    token: contributor.token
  });
  assert.equal(listedBallots.payload.state, 'ready');
  assert.equal((await call(env, `/api/app/family/proposal?proposal_id=${familyProposal.payload.proposal_id}`, {
    token: contributor.token
  })).payload.status, 'BALLOTED');
  assert.equal((await call(env, '/api/app/family/ballots/vote', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/family/ballots/vote?vote_id=fam-bvote-missing-vote-00000001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-vote-0001',
      ballot_id: ballot.payload.ballot_id,
      proposal_id: familyProposal.payload.proposal_id,
      vote_value: 'MAYBE'
    }
  })).response.status, 400);
  const ballotVote = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-vote-0002',
      ballot_id: ballot.payload.ballot_id,
      proposal_id: familyProposal.payload.proposal_id,
      vote_value: 'FOR'
    }
  });
  assert.equal(ballotVote.response.status, 201);
  assert.equal(ballotVote.payload.vote_value, 'FOR');
  assert.equal(ballotVote.payload.self, true);
  assert.equal('voter_subject' in ballotVote.payload, false);
  const ballotVoteDetail = await call(
    env,
    `/api/app/family/ballots/vote?vote_id=${ballotVote.payload.vote_id}`,
    {token: contributor.token}
  );
  assert.equal(ballotVoteDetail.response.status, 200);
  assert.equal(ballotVoteDetail.payload.vote_value, 'FOR');
  const replayedBallotVote = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-family-ballot-vote-0002',
      ballot_id: ballot.payload.ballot_id,
      proposal_id: familyProposal.payload.proposal_id,
      vote_value: 'FOR'
    }
  });
  assert.equal(replayedBallotVote.response.status, 200);
  assert.equal(replayedBallotVote.payload.idempotent, true);

  const workspace = await call(env, '/api/app/artisan/workspace', {token: contributor.token});
  assert.equal(workspace.response.status, 403);
  const maker = await readyMember(env, ownerToken, {handle: 'http-idd-maker', role: 'MAKER', prefix: 'http-idd'});
  const artisan = await call(env, '/api/app/artisan/workspace', {token: maker.token});
  assert.equal(artisan.response.status, 200);
  assert.equal(artisan.payload.identity_verification.enabled, false);
  assert.equal(artisan.payload.state, 'empty');
  const vacantSubmissions = await call(env, '/api/app/artisan/submissions', {token: maker.token});
  assert.equal(vacantSubmissions.response.status, 200);
  assert.equal(vacantSubmissions.payload.state, 'empty');
  const vacantAssignments = await call(env, '/api/app/artisan/assignments', {token: maker.token});
  assert.equal(vacantAssignments.response.status, 200);
  assert.equal(vacantAssignments.payload.state, 'empty');
  const vacantTimes = await call(env, '/api/app/artisan/times', {token: maker.token});
  assert.equal(vacantTimes.response.status, 200);
  assert.equal(vacantTimes.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-empty01',
      started_at: 1_700_000_000,
      ended_at: 1_700_001_800
    }
  })).response.status, 404);
  const vacantHelps = await call(env, '/api/app/artisan/helps', {token: maker.token});
  assert.equal(vacantHelps.response.status, 200);
  assert.equal(vacantHelps.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-empty1',
      summary: 'Need a simpler step'
    }
  })).response.status, 404);
  const vacantSchedules = await call(env, '/api/app/artisan/schedules', {token: maker.token});
  assert.equal(vacantSchedules.response.status, 200);
  assert.equal(vacantSchedules.payload.state, 'empty');
  const vacantChanges = await call(env, '/api/app/artisan/schedules/changes', {token: maker.token});
  assert.equal(vacantChanges.response.status, 200);
  assert.equal(vacantChanges.payload.state, 'empty');
  const vacantAbilities = await call(env, '/api/app/artisan/abilities', {token: maker.token});
  assert.equal(vacantAbilities.response.status, 200);
  assert.equal(vacantAbilities.payload.state, 'empty');
  const vacantPrograms = await call(env, '/api/app/artisan/skills/programs', {token: maker.token});
  assert.equal(vacantPrograms.response.status, 200);
  assert.equal(vacantPrograms.payload.state, 'empty');
  const vacantEnrollments = await call(env, '/api/app/artisan/skills/enrollments', {token: maker.token});
  assert.equal(vacantEnrollments.response.status, 200);
  assert.equal(vacantEnrollments.payload.state, 'empty');
  const vacantModules = await call(env, '/api/app/artisan/skills/modules', {token: maker.token});
  assert.equal(vacantModules.response.status, 200);
  assert.equal(vacantModules.payload.state, 'empty');
  const vacantProgress = await call(env, '/api/app/artisan/skills/progress', {token: maker.token});
  assert.equal(vacantProgress.response.status, 200);
  assert.equal(vacantProgress.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-empty1',
      starts_at: 1_800_000_000,
      ends_at: 1_800_003_600
    }
  })).response.status, 404);
  const vacantProfile = await call(env, '/api/app/artisan/profile', {token: maker.token});
  assert.equal(vacantProfile.response.status, 200);
  assert.equal(vacantProfile.payload.state, 'empty');
  assert.equal(vacantProfile.payload.faith_inferred, false);
  const vacantAssessments = await call(env, '/api/app/artisan/assessments', {token: maker.token});
  assert.equal(vacantAssessments.response.status, 200);
  assert.equal(vacantAssessments.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-empty',
      motor_level: 'GUIDED'
    }
  })).response.status, 404);
  const vacantInstructions = await call(env, '/api/app/artisan/instructions', {token: maker.token});
  assert.equal(vacantInstructions.response.status, 200);
  assert.equal(vacantInstructions.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-empty',
      assignment_id: 'artisan-asg-missing-assign-01',
      format: 'STEPPED',
      title: 'Empty pack',
      steps: [{body: 'Tape the first edge'}]
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/assessments/submit', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-submit-empty',
      assessment_id: 'artisan-skill-missing-assess-01'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/instructions/publish', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-pub-empty',
      pack_id: 'artisan-ipack-missing-pack-01'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-empty01',
      schedule_id: 'artisan-sched-missing-entry-001',
      reason: 'Need a later start'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-empty',
      assignment_id: 'artisan-asg-missing-assign-01',
      assessment_id: 'artisan-skill-missing-assess-01',
      motor_requirement: 'SUPPORT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ske-empty01',
      program_id: 'artisan-skp-missing-program-01'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-profile-bad1',
      display_name: 'HTTP maker',
      preferred_language: 'en',
      communication_preference: 'sms'
    }
  })).response.status, 400);
  const createdProfile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-profile-01',
      display_name: 'HTTP maker',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(createdProfile.response.status, 201);
  assert.equal(createdProfile.payload.display_name, 'HTTP maker');
  assert.equal(createdProfile.payload.privacy_level, 'PRIVATE');
  assert.equal(createdProfile.payload.faith_inferred, false);
  assert.equal(createdProfile.payload.identity_verification.enabled, false);
  assert.equal('account_subject' in createdProfile.payload, false);
  const profileDetail = await call(env, '/api/app/artisan/profile', {token: maker.token});
  assert.equal(profileDetail.response.status, 200);
  assert.equal(profileDetail.payload.state, 'ready');
  assert.equal(profileDetail.payload.participant.display_name, 'HTTP maker');
  const replayedProfile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-profile-01',
      display_name: 'HTTP maker',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(replayedProfile.response.status, 200);
  assert.equal(replayedProfile.payload.idempotent, true);
  const emptyIndependent = await call(env, '/api/app/artisan/independent-agreements', {token: maker.token});
  assert.equal(emptyIndependent.response.status, 200);
  assert.equal(emptyIndependent.payload.state, 'empty');
  assert.equal(emptyIndependent.payload.live_payment_executed, false);
  const independent = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ind-0001',
      label: 'HTTP independent Catholic print'
    }
  });
  assert.equal(independent.response.status, 201);
  assert.equal(independent.payload.classification, 'INDEPENDENT');
  assert.equal(independent.payload.storefront_key, 'UNASSIGNED');
  assert.equal(independent.payload.live_payment_executed, false);
  assert.equal(independent.payload.employment_mixed, false);
  assert.equal((await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ind-emp',
      classification: 'EMPLOYMENT',
      label: 'HTTP mixed employment'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/independent-agreements/catalog', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ind-hebr',
      arrangement_id: independent.payload.arrangement_id,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const assignedIndependent = await call(env, '/api/app/artisan/independent-agreements/catalog', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ind-cat1',
      arrangement_id: independent.payload.arrangement_id,
      storefront_key: 'CATHOLIC_CHRISTIAN'
    }
  });
  assert.equal(assignedIndependent.response.status, 201);
  assert.equal(assignedIndependent.payload.classification, 'INDEPENDENT');
  assert.equal(assignedIndependent.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(assignedIndependent.payload.classification_changed, false);
  const independentDetail = await call(
    env,
    `/api/app/artisan/independent-agreement?arrangement_id=${independent.payload.arrangement_id}`,
    {token: maker.token}
  );
  assert.equal(independentDetail.response.status, 200);
  assert.equal(independentDetail.payload.catalog_assigned, true);
  assert.equal((await call(env, '/api/app/artisan/independent-agreement', {token: maker.token})).response.status, 400);
  const emptyRecognition = await call(env, '/api/app/artisan/recognitions', {token: maker.token});
  assert.equal(emptyRecognition.response.status, 200);
  assert.equal(emptyRecognition.payload.state, 'empty');
  assert.equal(emptyRecognition.payload.punitive_comparison, false);
  assert.equal(emptyRecognition.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-rec-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'Self offered',
      body_summary: 'Maker cannot offer recognition'
    }
  })).response.status, 403);
  const offeredRecognition = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-rec-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'HTTP steady progress',
      body_summary: 'Recognizes consistent practice with support.'
    }
  });
  assert.equal(offeredRecognition.response.status, 201);
  assert.equal(offeredRecognition.payload.status, 'OFFERED');
  assert.equal(offeredRecognition.payload.punitive_comparison, false);
  assert.equal(offeredRecognition.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-rec-rank',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'Ranked first',
      body_summary: 'Would rank first',
      comparison_rank: 1
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-rec-hebr',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'Hebrew goods',
      body_summary: 'Would invent Hebrew goods',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const listedRecognition = await call(env, '/api/app/artisan/recognitions', {token: maker.token});
  assert.equal(listedRecognition.response.status, 200);
  assert.equal(listedRecognition.payload.state, 'ready');
  assert.equal(listedRecognition.payload.items[0].recognition_id, offeredRecognition.payload.recognition_id);
  const recognitionDetail = await call(
    env,
    `/api/app/artisan/recognition?recognition_id=${offeredRecognition.payload.recognition_id}`,
    {token: maker.token}
  );
  assert.equal(recognitionDetail.response.status, 200);
  assert.equal(recognitionDetail.payload.title, 'HTTP steady progress');
  assert.equal((await call(env, '/api/app/artisan/recognition', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/recognitions/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-rec-mail',
      recognition_id: offeredRecognition.payload.recognition_id,
      public_share_consent: false,
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/recognitions/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-rec-c-hebr',
      recognition_id: offeredRecognition.payload.recognition_id,
      public_share_consent: false,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const declinedRecognition = await call(env, '/api/app/artisan/recognitions/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-rec-c-0001',
      recognition_id: offeredRecognition.payload.recognition_id,
      public_share_consent: false
    }
  });
  assert.equal(declinedRecognition.response.status, 201);
  assert.equal(declinedRecognition.payload.status, 'DECLINED_PUBLIC');
  assert.equal(declinedRecognition.payload.public_share_consent, false);
  const replayedRecognition = await call(env, '/api/app/artisan/recognitions/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-rec-c-0001',
      recognition_id: offeredRecognition.payload.recognition_id,
      public_share_consent: false
    }
  });
  assert.equal(replayedRecognition.response.status, 200);
  assert.equal(replayedRecognition.payload.idempotent, true);
  const emptyPortfolio = await call(env, '/api/app/artisan/portfolio', {token: maker.token});
  assert.equal(emptyPortfolio.response.status, 200);
  assert.equal(emptyPortfolio.payload.state, 'empty');
  assert.equal(emptyPortfolio.payload.file_uploaded, false);
  assert.equal(emptyPortfolio.payload.live_storage, false);
  assert.equal((await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-pfo-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'Self added',
      object_key: 'private/artisan/portfolio/self-001'
    }
  })).response.status, 403);
  const addedPortfolio = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-pfo-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'HTTP completed panel',
      object_key: 'private/artisan/portfolio/http-001'
    }
  });
  assert.equal(addedPortfolio.response.status, 201);
  assert.equal(addedPortfolio.payload.visibility, 'PRIVATE');
  assert.equal(addedPortfolio.payload.file_uploaded, false);
  assert.equal('object_key' in addedPortfolio.payload, false);
  assert.equal((await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-pfo-hebr',
      participant_id: profileDetail.payload.participant.participant_id,
      title: 'Hebrew goods',
      object_key: 'private/artisan/portfolio/hebrew-001',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const listedPortfolio = await call(env, '/api/app/artisan/portfolio', {token: maker.token});
  assert.equal(listedPortfolio.response.status, 200);
  assert.equal(listedPortfolio.payload.state, 'ready');
  assert.equal(listedPortfolio.payload.items[0].item_id, addedPortfolio.payload.item_id);
  const portfolioDetail = await call(
    env,
    `/api/app/artisan/portfolio/item?item_id=${addedPortfolio.payload.item_id}`,
    {token: maker.token}
  );
  assert.equal(portfolioDetail.response.status, 200);
  assert.equal(portfolioDetail.payload.title, 'HTTP completed panel');
  assert.equal((await call(env, '/api/app/artisan/portfolio/item', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/portfolio/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-pfo-c-hebr',
      item_id: addedPortfolio.payload.item_id,
      public_consent: true,
      storefront_target: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const consentedPortfolio = await call(env, '/api/app/artisan/portfolio/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-pfo-c-0001',
      item_id: addedPortfolio.payload.item_id,
      public_consent: true,
      storefront_target: 'CATHOLIC_CHRISTIAN'
    }
  });
  assert.equal(consentedPortfolio.response.status, 201);
  assert.equal(consentedPortfolio.payload.public_consent, true);
  assert.equal(consentedPortfolio.payload.storefront_target, 'CATHOLIC_CHRISTIAN');
  const replayedPortfolio = await call(env, '/api/app/artisan/portfolio/consent', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-pfo-c-0001',
      item_id: addedPortfolio.payload.item_id,
      public_consent: true,
      storefront_target: 'CATHOLIC_CHRISTIAN'
    }
  });
  assert.equal(replayedPortfolio.response.status, 200);
  assert.equal(replayedPortfolio.payload.idempotent, true);
  const emptyBenefits = await call(env, '/api/app/artisan/benefits', {token: maker.token});
  assert.equal(emptyBenefits.response.status, 200);
  assert.equal(emptyBenefits.payload.state, 'empty');
  assert.equal(emptyBenefits.payload.certainty_claim, false);
  assert.equal((await call(env, '/api/app/artisan/benefits?foo=1', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/benefits', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ben-maker',
      title: 'Maker cannot publish',
      jurisdiction_label: 'US-Federal',
      source_label: 'SSA overview',
      source_date_utc: '2026-01-15',
      summary: 'Maker cannot publish benefits resources.',
      counselor_referral_label: 'Ask a qualified benefits counselor'
    }
  })).response.status, 403);
  const publishedBenefit = await call(env, '/api/app/artisan/benefits', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-ben-0001',
      title: 'HTTP employment overview',
      jurisdiction_label: 'US-Federal',
      source_label: 'SSA Ticket to Work overview',
      source_date_utc: '2026-01-15',
      summary: 'General dated information only. Not individualized eligibility advice.',
      counselor_referral_label: 'Ask a qualified benefits counselor'
    }
  });
  assert.equal(publishedBenefit.response.status, 201);
  assert.equal(publishedBenefit.payload.certainty_claim, false);
  assert.equal(publishedBenefit.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/benefits', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-ben-hebr',
      title: 'Hebrew goods',
      jurisdiction_label: 'US-Federal',
      source_label: 'SSA overview',
      source_date_utc: '2026-01-15',
      summary: 'Would invent Hebrew goods.',
      counselor_referral_label: 'Ask a qualified benefits counselor',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/benefits', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-ben-cert',
      title: 'Certainty is refused',
      jurisdiction_label: 'US-Federal',
      source_label: 'SSA overview',
      source_date_utc: '2026-01-15',
      summary: 'Would claim certainty.',
      counselor_referral_label: 'Ask a qualified benefits counselor',
      certainty_claim: true
    }
  })).response.status, 400);
  const listedBenefits = await call(env, '/api/app/artisan/benefits', {token: maker.token});
  assert.equal(listedBenefits.response.status, 200);
  assert.equal(listedBenefits.payload.state, 'ready');
  const benefitDetail = await call(
    env,
    `/api/app/artisan/benefit?resource_id=${publishedBenefit.payload.resource_id}`,
    {token: maker.token}
  );
  assert.equal(benefitDetail.response.status, 200);
  assert.equal(benefitDetail.payload.title, 'HTTP employment overview');
  assert.equal((await call(env, '/api/app/artisan/benefit', {token: maker.token})).response.status, 400);
  const emptyReferrals = await call(env, '/api/app/artisan/benefits/referrals', {token: maker.token});
  assert.equal(emptyReferrals.response.status, 200);
  assert.equal(emptyReferrals.payload.state, 'empty');
  assert.equal(emptyReferrals.payload.eligibility_decided, false);
  assert.equal(emptyReferrals.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/benefits/referrals?foo=1', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ref-elig',
      resource_id: publishedBenefit.payload.resource_id,
      counselor_label: 'Qualified disability benefits counselor',
      eligibility_decided: true
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ref-mail',
      resource_id: publishedBenefit.payload.resource_id,
      counselor_label: 'Qualified disability benefits counselor',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ref-hebr',
      resource_id: publishedBenefit.payload.resource_id,
      counselor_label: 'Qualified disability benefits counselor',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const queuedReferral = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ref-0001',
      resource_id: publishedBenefit.payload.resource_id,
      counselor_label: 'Qualified disability benefits counselor'
    }
  });
  assert.equal(queuedReferral.response.status, 201);
  assert.equal(queuedReferral.payload.status, 'QUEUED');
  assert.equal(queuedReferral.payload.eligibility_decided, false);
  assert.equal(queuedReferral.payload.live_email_sent, false);
  const listedBenefitsReferrals = await call(env, '/api/app/artisan/benefits/referrals', {token: maker.token});
  assert.equal(listedBenefitsReferrals.payload.items[0].referral_id, queuedReferral.payload.referral_id);
  const benefitsReferralDetail = await call(
    env,
    `/api/app/artisan/benefits/referral?referral_id=${queuedReferral.payload.referral_id}`,
    {token: maker.token}
  );
  assert.equal(benefitsReferralDetail.response.status, 200);
  assert.equal(benefitsReferralDetail.payload.counselor_label, 'Qualified disability benefits counselor');
  assert.equal((await call(env, '/api/app/artisan/benefits/referral', {token: maker.token})).response.status, 400);
  const emptyGrants = await call(env, '/api/app/artisan/support-grants', {token: maker.token});
  assert.equal(emptyGrants.response.status, 200);
  assert.equal(emptyGrants.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sgr-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      support_subject: 'coach-subject-0001'
    }
  })).response.status, 403);
  const granted = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-sgr-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      support_subject: 'coach-subject-0001'
    }
  });
  assert.equal(granted.response.status, 201);
  assert.equal(granted.payload.status, 'ACTIVE');
  const listedGrants = await call(env, '/api/app/artisan/support-grants', {token: maker.token});
  assert.equal(listedGrants.response.status, 200);
  assert.equal(listedGrants.payload.items[0].grant_id, granted.payload.grant_id);
  const grantDetail = await call(
    env,
    `/api/app/artisan/support-grant?grant_id=${granted.payload.grant_id}`,
    {token: maker.token}
  );
  assert.equal(grantDetail.response.status, 200);
  const sentMessage = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-smsg-0001',
      grant_id: granted.payload.grant_id,
      body_summary: 'Checking in about tomorrow schedule accommodation.'
    }
  });
  assert.equal(sentMessage.response.status, 201);
  assert.equal(sentMessage.payload.notification_status, 'QUEUED');
  assert.equal(sentMessage.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-smsg-mail',
      grant_id: granted.payload.grant_id,
      body_summary: 'Would send live email',
      live_email_sent: true
    }
  })).response.status, 400);
  const listedMessages = await call(env, '/api/app/artisan/support-messages', {token: maker.token});
  assert.equal(listedMessages.response.status, 200);
  assert.equal(listedMessages.payload.items[0].message_id, sentMessage.payload.message_id);
  const messageDetail = await call(
    env,
    `/api/app/artisan/support-message?message_id=${sentMessage.payload.message_id}`,
    {token: maker.token}
  );
  assert.equal(messageDetail.response.status, 200);
  assert.equal(messageDetail.payload.notification_status, 'QUEUED');
  assert.equal((await call(env, '/api/app/artisan/support-message', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/support-grants/revoke', {
    method: 'POST',
    token: maker.token,
    body: {request_id: 'http-artisan-sgr-revoke-maker', grant_id: granted.payload.grant_id}
  })).response.status, 403);
  const revokedGrant = await call(env, '/api/app/artisan/support-grants/revoke', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-artisan-sgr-revoke-0001', grant_id: granted.payload.grant_id}
  });
  assert.equal(revokedGrant.response.status, 201);
  assert.equal(revokedGrant.payload.status, 'REVOKED');
  assert.equal(revokedGrant.payload.live_email_sent, false);
  assert.equal((await call(env, '/api/app/artisan/support-grants/revoke?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-artisan-sgr-revoke-qry', grant_id: granted.payload.grant_id}
  })).response.status, 404);
  const emptyEarnings = await call(env, '/api/app/artisan/earnings', {token: maker.token});
  assert.equal(emptyEarnings.response.status, 200);
  assert.equal(emptyEarnings.payload.state, 'empty');
  assert.equal(emptyEarnings.payload.live_payroll_executed, false);
  assert.equal(emptyEarnings.payload.unconfirmed_never_marked_paid, true);
  assert.equal((await call(env, '/api/app/artisan/earnings?foo=1', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-agr-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_type: 'EMPLOYMENT',
      label: 'Maker cannot create agreement',
      rate_cents: 2500,
      effective_from: 1900000000
    }
  })).response.status, 403);
  const agreement = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-agr-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_type: 'EMPLOYMENT',
      label: 'HTTP studio assistant rate',
      currency: 'USD',
      rate_cents: 2500,
      effective_from: 1900000000
    }
  });
  assert.equal(agreement.response.status, 201);
  assert.equal(agreement.payload.agreement_type, 'EMPLOYMENT');
  assert.equal(agreement.payload.live_payroll_executed, false);
  assert.equal((await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-agr-hebr',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_type: 'EMPLOYMENT',
      label: 'Hebrew goods',
      rate_cents: 2500,
      effective_from: 1900000000,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-earn-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      source_type: 'TIME',
      source_id: 'artisan-time-http-0001',
      amount_cents: 5000
    }
  })).response.status, 403);
  const earnings = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-earn-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      source_type: 'TIME',
      source_id: 'artisan-time-http-0001',
      amount_cents: 5000
    }
  });
  assert.equal(earnings.response.status, 201);
  assert.equal(earnings.payload.status, 'PENDING');
  assert.equal(earnings.payload.verified_paid, false);
  assert.equal(earnings.payload.live_payroll_executed, false);
  assert.equal((await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-earn-pay',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      source_type: 'TIME',
      source_id: 'artisan-time-http-0002',
      amount_cents: 5000,
      live_payroll_executed: true
    }
  })).response.status, 400);
  const listedEarnings = await call(env, '/api/app/artisan/earnings', {token: maker.token});
  assert.equal(listedEarnings.response.status, 200);
  assert.equal(listedEarnings.payload.state, 'ready');
  assert.equal(listedEarnings.payload.estimated_minor, 5000);
  assert.equal(listedEarnings.payload.verified_paid_minor, 0);
  assert.equal(listedEarnings.payload.unconfirmed_never_marked_paid, true);
  const earningsDetail = await call(
    env,
    `/api/app/artisan/earnings/item?earnings_id=${earnings.payload.earnings_id}`,
    {token: maker.token}
  );
  assert.equal(earningsDetail.response.status, 200);
  assert.equal(earningsDetail.payload.status, 'PENDING');
  assert.equal(earningsDetail.payload.live_payroll_executed, false);
  assert.equal((await call(env, '/api/app/artisan/earnings/item', {token: maker.token})).response.status, 400);
  const earningsApproveBody = {
    request_id: 'http-artisan-earn-approve-01',
    earnings_id: earnings.payload.earnings_id
  };
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: maker.token,
    body: earningsApproveBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: earningsApproveBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-short', earnings_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-miss', earnings_id: 'http-earn-missing'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-pay', live_payroll_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-paid', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, photo: 'bench.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, request_id: 'http-earn-approve-mail', live_email_sent: true}
  })).response.status, 400);
  const savedEarningsApproval = await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: earningsApproveBody
  });
  assert.equal(savedEarningsApproval.response.status, 201);
  assert.equal(savedEarningsApproval.payload.earnings_id, earnings.payload.earnings_id);
  assert.equal(savedEarningsApproval.payload.status, 'APPROVED');
  assert.equal(savedEarningsApproval.payload.verified_paid, false);
  assert.equal(savedEarningsApproval.payload.live_payroll_executed, false);
  assert.equal(savedEarningsApproval.payload.payment_executed, false);
  assert.equal(savedEarningsApproval.payload.live_email_sent, false);
  assert.equal(savedEarningsApproval.payload.catalog_published, false);
  assert.equal(savedEarningsApproval.payload.cents_hidden, true);
  assert.equal(savedEarningsApproval.payload.idempotent, false);
  assert.equal('amount_cents' in savedEarningsApproval.payload, false);
  assert.equal(JSON.stringify(savedEarningsApproval.payload).includes('content_hash'), false);
  const earningsApprovalReplay = await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: earningsApproveBody
  });
  assert.equal(earningsApprovalReplay.response.status, 200);
  assert.equal(earningsApprovalReplay.payload.status, 'APPROVED');
  assert.equal(earningsApprovalReplay.payload.verified_paid, false);
  assert.equal(earningsApprovalReplay.payload.cents_hidden, true);
  assert.equal(earningsApprovalReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...earningsApproveBody, plain_status: 'A different approval note.'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/earnings/approve', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: 'http-earn-approve-again', earnings_id: earnings.payload.earnings_id}
  })).response.status, 409);
  const approvedEarnings = await call(
    env,
    `/api/app/artisan/earnings/item?earnings_id=${earnings.payload.earnings_id}`,
    {token: maker.token}
  );
  assert.equal(approvedEarnings.response.status, 200);
  assert.equal(approvedEarnings.payload.status, 'APPROVED');
  const ledgerParticipant = profileDetail.payload.participant.participant_id;
  assert.equal((await call(env, '/api/app/artisan/earnings/ledger', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}`, {
    token: contributor.token
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/earnings/ledger?participant_id=short', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/earnings/ledger?foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/earnings/ledger?participant_id=artisan-part-missing-person01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}&storefront_key=HEBREW_JEWISH`, {
    token: ownerToken
  })).response.status, 403);
  assert.equal((await call(env, `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}&live_payroll_executed=true`, {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}&live_email_sent=true`, {
    token: ownerToken
  })).response.status, 400);
  const earningsLedger = await call(
    env,
    `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}`,
    {token: maker.token}
  );
  assert.equal(earningsLedger.response.status, 200);
  assert.equal(earningsLedger.payload.state, 'ready');
  assert.equal(earningsLedger.payload.cents_hidden, true);
  assert.equal(earningsLedger.payload.verified_paid, false);
  assert.equal(earningsLedger.payload.live_payroll_executed, false);
  assert.equal(earningsLedger.payload.payment_executed, false);
  assert.equal(earningsLedger.payload.live_email_sent, false);
  assert.equal(earningsLedger.payload.catalog_published, false);
  assert.equal(earningsLedger.payload.mark_paid, false);
  assert.equal(earningsLedger.payload.faith_scope, 'CATHOLIC');
  assert.equal(earningsLedger.payload.items.some((item) => item.earnings_id === earnings.payload.earnings_id && item.status === 'APPROVED'), true);
  assert.equal(earningsLedger.payload.items.every((item) => item.verified_paid === false), true);
  assert.equal(JSON.stringify(earningsLedger.payload).includes('amount_cents'), false);
  assert.equal(JSON.stringify(earningsLedger.payload).includes('currency'), false);
  assert.equal(JSON.stringify(earningsLedger.payload).includes('source_id'), false);
  assert.equal(JSON.stringify(earningsLedger.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(earningsLedger.payload).includes('5000'), false);
  const ownerLedger = await call(
    env,
    `/api/app/artisan/earnings/ledger?participant_id=${ledgerParticipant}`,
    {token: ownerToken}
  );
  assert.equal(ownerLedger.response.status, 200);
  assert.equal(ownerLedger.payload.items.some((item) => item.earnings_id === earnings.payload.earnings_id), true);
  assert.equal(approvedEarnings.payload.verified_paid, false);
  assert.equal(approvedEarnings.payload.live_payroll_executed, false);
  const emptyTemplates = await call(env, '/api/app/artisan/templates', {token: maker.token});
  assert.equal(emptyTemplates.response.status, 200);
  assert.equal(emptyTemplates.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/templates?foo=1', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-tpl-maker',
      title: 'Maker cannot approve',
      content_classification: 'NEUTRAL',
      steps_summary: 'One numbered region.',
      kit_items_summary: 'Canvas and large brush.',
      accommodations_summary: 'One step per screen.'
    }
  })).response.status, 403);
  const template = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-tpl-0001',
      title: 'HTTP large-brush panel kit',
      content_classification: 'NEUTRAL',
      steps_summary: 'Numbered regions with symbol alternatives.',
      kit_items_summary: 'Canvas, six labeled paints, large brush.',
      accommodations_summary: 'One step per screen; no timed drills.'
    }
  });
  assert.equal(template.response.status, 201);
  assert.equal(template.payload.status, 'APPROVED');
  assert.equal(template.payload.content_classification, 'NEUTRAL');
  assert.equal((await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-tpl-hebr',
      title: 'Hebrew goods kit',
      content_classification: 'JEWISH',
      steps_summary: 'Would invent Hebrew goods.',
      kit_items_summary: 'Would invent Hebrew kits.',
      accommodations_summary: 'Would invent Hebrew goods.'
    }
  })).response.status, 403);
  const listedTemplates = await call(env, '/api/app/artisan/templates', {token: maker.token});
  assert.equal(listedTemplates.response.status, 200);
  assert.equal(listedTemplates.payload.state, 'ready');
  const templateDetail = await call(
    env,
    `/api/app/artisan/template?template_id=${template.payload.template_id}`,
    {token: maker.token}
  );
  assert.equal(templateDetail.response.status, 200);
  assert.equal(templateDetail.payload.title, 'HTTP large-brush panel kit');
  assert.equal((await call(env, '/api/app/artisan/template', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-mat-maker',
      template_id: template.payload.template_id,
      sku_label: 'PBN-KIT-LG-01',
      quantity: 1
    }
  })).response.status, 403);
  const reserved = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-mat-0001',
      template_id: template.payload.template_id,
      sku_label: 'PBN-KIT-LG-01',
      quantity: 1
    }
  });
  assert.equal(reserved.response.status, 201);
  assert.equal(reserved.payload.status, 'RESERVED');
  const listedMaterials = await call(env, '/api/app/artisan/materials', {token: maker.token});
  assert.equal(listedMaterials.response.status, 200);
  assert.equal(listedMaterials.payload.state, 'empty');
  const ownerMaterials = await call(env, '/api/app/artisan/materials', {token: ownerToken});
  assert.equal(ownerMaterials.response.status, 200);
  assert.equal(ownerMaterials.payload.items[0].reservation_id, reserved.payload.reservation_id);
  const emptyIncidents = await call(env, '/api/app/artisan/incidents', {token: maker.token});
  assert.equal(emptyIncidents.response.status, 200);
  assert.equal(emptyIncidents.payload.state, 'empty');
  const incident = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-prv-0001',
      summary: 'Participant requested concern review for a support note export.'
    }
  });
  assert.equal(incident.response.status, 201);
  assert.equal(incident.payload.status, 'ROUTED');
  assert.equal(incident.payload.human_appeal_available, true);
  assert.equal((await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-prv-mail',
      summary: 'Would send live email',
      live_email_sent: true
    }
  })).response.status, 400);
  const listedIncidents = await call(env, '/api/app/artisan/incidents', {token: maker.token});
  assert.equal(listedIncidents.response.status, 200);
  assert.equal(listedIncidents.payload.items[0].incident_id, incident.payload.incident_id);
  const incidentDetail = await call(
    env,
    `/api/app/artisan/incident?incident_id=${incident.payload.incident_id}`,
    {token: maker.token}
  );
  assert.equal(incidentDetail.response.status, 200);
  assert.equal(incidentDetail.payload.human_appeal_available, true);
  assert.equal((await call(env, '/api/app/artisan/incident', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/applications', {token: maker.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/applications?foo=1', {token: ownerToken})).response.status, 404);
  const emptyApplications = await call(env, '/api/app/artisan/applications', {token: ownerToken});
  assert.equal(emptyApplications.response.status, 200);
  assert.equal(emptyApplications.payload.state, 'empty');
  sqlite.prepare(`INSERT INTO artisan_applications(
    id,request_id,request_hash,contact_ciphertext,contact_nonce,preferred_language,communication_preference,
    interests_json,accommodations_note,consent_version,status
  ) VALUES(?,?,?,?,?,?,?,?,?,?, 'RECEIVED')`).run(
    'artisan-app-http-review-0001',
    'artisan-req-http-review-0001',
    'a'.repeat(64),
    Buffer.alloc(16, 7),
    Buffer.alloc(12, 3),
    'en',
    'email',
    JSON.stringify(['painting']),
    'Large buttons help me.',
    'artisan-inquiry-consent-v1'
  );
  const listedApplications = await call(env, '/api/app/artisan/applications', {token: ownerToken});
  assert.equal(listedApplications.response.status, 200);
  assert.equal(listedApplications.payload.items[0].application_id, 'artisan-app-http-review-0001');
  assert.equal(listedApplications.payload.contact_revealed, false);
  assert.equal('contact_ciphertext' in listedApplications.payload.items[0], false);
  const reviewedApplication = await call(env, '/api/app/artisan/applications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-app-rev-0001',
      application_id: 'artisan-app-http-review-0001',
      status: 'UNDER_REVIEW',
      note: 'Owner recorded review. Contact stays encrypted.'
    }
  });
  assert.equal(reviewedApplication.response.status, 201);
  assert.equal(reviewedApplication.payload.status, 'UNDER_REVIEW');
  assert.equal(reviewedApplication.payload.contact_revealed, false);
  assert.equal((await call(env, '/api/app/artisan/applications', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-app-rev-maker',
      application_id: 'artisan-app-http-review-0001',
      status: 'ACCEPTED'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/applications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-app-rev-mail',
      application_id: 'artisan-app-http-review-0001',
      status: 'ACCEPTED',
      live_email_sent: true
    }
  })).response.status, 400);
  const applicationDetail = await call(
    env,
    '/api/app/artisan/application?application_id=artisan-app-http-review-0001',
    {token: ownerToken}
  );
  assert.equal(applicationDetail.response.status, 200);
  assert.equal(applicationDetail.payload.contact_encrypted, true);
  assert.equal((await call(env, '/api/app/artisan/application', {token: ownerToken})).response.status, 400);
  env.ARTISAN_CONTACT_KEY = 'local-artisan-contact-key-32chars';
  const inquiryBody = {
    request_id: 'http-artisan-inq-0001',
    contact: 'desk-ref-http-01',
    preferred_language: 'en',
    communication_preference: 'assisted',
    interests: [],
    consent_version: 'artisan-inquiry-consent-v1'
  };
  assert.equal((await call(env, '/api/app/artisan/inquiry?foo=1', {
    method: 'POST', token: maker.token, body: inquiryBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', body: inquiryBody
  })).response.status, 401);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'http-artisan-inq-consent', consent_version: 'other'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'http-artisan-inq-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'http-artisan-inq-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'http-artisan-inq-photo', photo: 'face.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: {...inquiryBody, request_id: 'http-artisan-inq-note', accommodations_note: 'A private note'}
  })).response.status, 400);
  const honeypotProgramInquiry = await call(env, '/api/app/artisan/inquiry', {
    method: 'POST',
    token: maker.token,
    body: {...inquiryBody, request_id: 'http-artisan-inq-honey', website: 'https://example.invalid'}
  });
  assert.equal(honeypotProgramInquiry.response.status, 200);
  assert.equal(honeypotProgramInquiry.payload.idempotent, true);
  assert.equal(honeypotProgramInquiry.payload.contact_revealed, false);
  assert.equal(sqlite.prepare('SELECT id FROM artisan_applications WHERE request_id=?').get('http-artisan-inq-honey'), undefined);
  const sentProgramInquiry = await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: inquiryBody
  });
  assert.equal(sentProgramInquiry.response.status, 201);
  assert.equal(sentProgramInquiry.payload.status, 'RECEIVED');
  assert.equal(sentProgramInquiry.payload.idempotent, false);
  assert.equal(sentProgramInquiry.payload.contact_revealed, false);
  assert.equal(sentProgramInquiry.payload.live_email_sent, false);
  assert.equal(sentProgramInquiry.payload.payment_executed, false);
  assert.equal(sentProgramInquiry.payload.catalog_published, false);
  assert.equal(sentProgramInquiry.payload.identity_verified, false);
  assert.equal(sentProgramInquiry.payload.theology_decided, false);
  assert.equal(JSON.stringify(sentProgramInquiry.payload).includes('desk-ref-http-01'), false);
  assert.equal(JSON.stringify(sentProgramInquiry.payload).includes('ciphertext'), false);
  const storedInquiry = sqlite.prepare('SELECT contact_ciphertext FROM artisan_applications WHERE request_id=?').get('http-artisan-inq-0001');
  assert.equal(Buffer.from(storedInquiry.contact_ciphertext).includes(Buffer.from('desk-ref-http-01')), false);
  const replayedProgramInquiry = await call(env, '/api/app/artisan/inquiry', {
    method: 'POST', token: maker.token, body: inquiryBody
  });
  assert.equal(replayedProgramInquiry.response.status, 200);
  assert.equal(replayedProgramInquiry.payload.idempotent, true);
  assert.equal(replayedProgramInquiry.payload.application_id, sentProgramInquiry.payload.application_id);
  assert.equal((await call(env, '/api/app/artisan/inquiry', {
    method: 'POST',
    token: maker.token,
    body: {...inquiryBody, contact: 'desk-ref-http-02'}
  })).response.status, 409);
  const emptySettlements = await call(env, '/api/app/artisan/settlements', {token: maker.token});
  assert.equal(emptySettlements.response.status, 200);
  assert.equal(emptySettlements.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-set-maker',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: '2026-W01',
      gross_cents: 5000,
      adjustment_cents: 0,
      export_duplicate_guard: 'http-export-guard-maker-01'
    }
  })).response.status, 403);
  const settlement = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-set-0001',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: '2026-W01',
      gross_cents: 5000,
      adjustment_cents: 0,
      export_duplicate_guard: 'http-export-guard-owner-01'
    }
  });
  assert.equal(settlement.response.status, 201);
  assert.equal(settlement.payload.status, 'RECONCILED');
  assert.equal(settlement.payload.live_payment_executed, false);
  assert.equal((await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-set-pay',
      participant_id: profileDetail.payload.participant.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: '2026-W02',
      gross_cents: 5000,
      export_duplicate_guard: 'http-export-guard-owner-02',
      live_payment_executed: true
    }
  })).response.status, 400);
  const listedSettlements = await call(env, '/api/app/artisan/settlements', {token: maker.token});
  assert.equal(listedSettlements.response.status, 200);
  assert.equal(listedSettlements.payload.items[0].reconciliation_id, settlement.payload.reconciliation_id);
  const settlementDetail = await call(
    env,
    `/api/app/artisan/settlement?reconciliation_id=${settlement.payload.reconciliation_id}`,
    {token: maker.token}
  );
  assert.equal(settlementDetail.response.status, 200);
  assert.equal(settlementDetail.payload.live_payment_executed, false);
  assert.equal((await call(env, '/api/app/artisan/settlement', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-profile-dup1',
      display_name: 'HTTP maker',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/profile?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-profile-qry1',
      display_name: 'HTTP maker',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  })).response.status, 404);
  const profiled = await call(env, '/api/app/artisan/workspace', {token: maker.token});
  await createArtisanAssignment(env.DB, {
    requestId: 'http-artisan-asg-00001',
    participantId: profiled.payload.participant.participant_id,
    title: 'HTTP supported task'
  }, {subject: ownerSubject, ownerSubject});
  const assigned = await call(env, '/api/app/artisan/workspace', {token: maker.token});
  const assignmentAccepted = await call(env, '/api/app/artisan/assignments/respond', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-acc-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      action: 'ACCEPT'
    }
  });
  assert.equal(assignmentAccepted.response.status, 200);
  assert.equal(assignmentAccepted.payload.status, 'ACCEPTED');
  assert.equal(assignmentAccepted.payload.identity_verification.enabled, false);
  const assignmentDetail = await call(
    env,
    `/api/app/artisan/assignment?assignment_id=${assigned.payload.assignments[0].assignment_id}`,
    {token: maker.token}
  );
  assert.equal(assignmentDetail.response.status, 200);
  assert.equal(assignmentDetail.payload.title, 'HTTP supported task');
  assert.equal((await call(env, '/api/app/artisan/assignment?assignment_id=artisan-asg-missing-assignment01', {token: maker.token})).response.status, 404);
  const emptyWorkProgress = await call(env, '/api/app/artisan/progress', {token: maker.token});
  assert.equal(emptyWorkProgress.response.status, 200);
  assert.equal(emptyWorkProgress.payload.state, 'empty');
  assert.equal(emptyWorkProgress.payload.public_ranking, false);
  const recordedWorkProgress = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-prg-0001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      progress_percent: 40,
      note_summary: 'Completed the first region.'
    }
  });
  assert.equal(recordedWorkProgress.response.status, 201);
  assert.equal(recordedWorkProgress.payload.status, 'IN_PROGRESS');
  assert.equal(recordedWorkProgress.payload.public_ranking, false);
  assert.equal(recordedWorkProgress.payload.file_uploaded, false);
  assert.equal('participant_subject' in recordedWorkProgress.payload, false);
  assert.equal((await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-prg-rank',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      progress_percent: 50,
      public_ranking: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-artisan-prg-other',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      progress_percent: 10
    }
  })).response.status, 403);
  const listedWorkProgress = await call(env, '/api/app/artisan/progress', {token: maker.token});
  assert.equal(listedWorkProgress.payload.items[0].progress_id, recordedWorkProgress.payload.progress_id);
  const workProgressDetail = await call(
    env,
    `/api/app/artisan/progress/item?progress_id=${recordedWorkProgress.payload.progress_id}`,
    {token: maker.token}
  );
  assert.equal(workProgressDetail.response.status, 200);
  assert.equal(workProgressDetail.payload.progress_percent, 40);
  assert.equal((await call(env, '/api/app/artisan/progress/item', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/time?time_entry_id=artisan-time-missing-entry-0001', {token: maker.token})).response.status, 404);
  const timed = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      started_at: 1_700_000_000,
      ended_at: 1_700_001_800,
      note: 'HTTP sandbox hours'
    }
  });
  assert.equal(timed.response.status, 201);
  assert.equal(timed.payload.status, 'DRAFT');
  assert.equal(timed.payload.note, 'HTTP sandbox hours');
  assert.equal(timed.payload.identity_verification.enabled, false);
  const timeDetail = await call(
    env,
    `/api/app/artisan/time?time_entry_id=${timed.payload.time_entry_id}`,
    {token: maker.token}
  );
  assert.equal(timeDetail.response.status, 200);
  assert.equal(timeDetail.payload.note, 'HTTP sandbox hours');
  const listedTimes = await call(env, '/api/app/artisan/times', {token: maker.token});
  assert.equal(listedTimes.response.status, 200);
  assert.equal(listedTimes.payload.state, 'ready');
  assert.equal(listedTimes.payload.items[0].time_entry_id, timed.payload.time_entry_id);
  const replayedTime = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      started_at: 1_700_000_000,
      ended_at: 1_700_001_800,
      note: 'HTTP sandbox hours'
    }
  });
  assert.equal(replayedTime.response.status, 200);
  assert.equal(replayedTime.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-00002',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      started_at: 1_700_000_600,
      ended_at: 1_700_002_400
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-00003',
      assignment_id: 'artisan-asg-missing-assignment01',
      started_at: 1_700_007_200,
      ended_at: 1_700_009_000
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-time-00004',
      started_at: 'now',
      ended_at: 1_700_001_800
    }
  })).response.status, 400);
  const coached = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      summary: 'Need a simpler step'
    }
  });
  assert.equal(coached.response.status, 201);
  assert.equal(coached.payload.status, 'REQUESTED');
  assert.equal(coached.payload.emergency_guarantee, false);
  assert.equal(coached.payload.identity_verification.enabled, false);
  const helpDetail = await call(
    env,
    `/api/app/artisan/help?help_id=${coached.payload.help_id}`,
    {token: maker.token}
  );
  assert.equal(helpDetail.response.status, 200);
  assert.equal(helpDetail.payload.summary, 'Need a simpler step');
  const listedHelps = await call(env, '/api/app/artisan/helps', {token: maker.token});
  assert.equal(listedHelps.response.status, 200);
  assert.equal(listedHelps.payload.state, 'ready');
  assert.equal(listedHelps.payload.items[0].help_id, coached.payload.help_id);
  const replayedHelp = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      summary: 'Need a simpler step'
    }
  });
  assert.equal(replayedHelp.response.status, 200);
  assert.equal(replayedHelp.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00002',
      assignment_id: 'artisan-asg-missing-assignment01',
      summary: 'Need a simpler step'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00003',
      channel: 'PHONE',
      summary: 'Need a simpler step'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00004',
      summary: ''
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/help', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/help?help_id=artisan-help-missing-request01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/helps?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-coach-00005',
      summary: 'Need a simpler step'
    }
  })).response.status, 404);
  const helpAckBody = {
    request_id: 'http-help-ack-0001',
    help_id: coached.payload.help_id
  };
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: maker.token,
    body: {...helpAckBody, request_id: 'http-help-ack-maker'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {...helpAckBody, request_id: 'http-help-ack-hebr1', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {...helpAckBody, request_id: 'http-help-ack-mail1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {...helpAckBody, request_id: 'http-help-ack-sms01', live_sms_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {...helpAckBody, request_id: 'http-help-ack-emerg1', emergency_dispatch: true}
  })).response.status, 400);
  const acknowledgedHelp = await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: helpAckBody
  });
  assert.equal(acknowledgedHelp.response.status, 201);
  assert.equal(acknowledgedHelp.payload.status, 'ACKNOWLEDGED');
  assert.equal(acknowledgedHelp.payload.emergency_guarantee, false);
  assert.equal(acknowledgedHelp.payload.live_email_sent, false);
  assert.equal(acknowledgedHelp.payload.live_sms_sent, false);
  assert.equal(acknowledgedHelp.payload.payment_executed, false);
  assert.equal(JSON.stringify(acknowledgedHelp.payload).includes('price'), false);
  const helpAckReplay = await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: helpAckBody
  });
  assert.equal(helpAckReplay.response.status, 200);
  assert.equal(helpAckReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {...helpAckBody, request_id: 'http-help-ack-again1'}
  })).response.status, 409);
  const scheduled = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00001',
      timezone: 'America/New_York',
      starts_at: 1_800_000_000,
      ends_at: 1_800_003_600,
      category: 'WORK',
      note: 'HTTP studio morning'
    }
  });
  assert.equal(scheduled.response.status, 201);
  assert.equal(scheduled.payload.status, 'SCHEDULED');
  assert.equal(scheduled.payload.identity_verification.enabled, false);
  const scheduleDetail = await call(
    env,
    `/api/app/artisan/schedule?schedule_id=${scheduled.payload.schedule_id}`,
    {token: maker.token}
  );
  assert.equal(scheduleDetail.response.status, 200);
  assert.equal(scheduleDetail.payload.note, 'HTTP studio morning');
  const listedSchedules = await call(env, '/api/app/artisan/schedules', {token: maker.token});
  assert.equal(listedSchedules.response.status, 200);
  assert.equal(listedSchedules.payload.state, 'ready');
  assert.equal(listedSchedules.payload.items[0].schedule_id, scheduled.payload.schedule_id);
  const replayedSchedule = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00001',
      timezone: 'America/New_York',
      starts_at: 1_800_000_000,
      ends_at: 1_800_003_600,
      category: 'WORK',
      note: 'HTTP studio morning'
    }
  });
  assert.equal(replayedSchedule.response.status, 200);
  assert.equal(replayedSchedule.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00002',
      timezone: 'America/New_York',
      starts_at: 1_800_001_800,
      ends_at: 1_800_005_000,
      category: 'WORK'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00003',
      timezone: 'America/New_York',
      starts_at: 1_800_000_000,
      ends_at: 1_800_000_000,
      category: 'WORK'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00004',
      timezone: 'America/New_York',
      starts_at: 1_800_010_000,
      ends_at: 1_800_010_600,
      category: 'PAYROLL'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/schedule', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/schedule?schedule_id=artisan-sched-missing-entry-001', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/schedules?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sched-00005',
      starts_at: 1_800_020_000,
      ends_at: 1_800_020_600
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-00002',
      schedule_id: scheduled.payload.schedule_id,
      reason: ''
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-00003',
      schedule_id: scheduled.payload.schedule_id,
      proposed_starts_at: 1_800_010_000,
      proposed_ends_at: 1_800_010_000,
      reason: 'Same start and end'
    }
  })).response.status, 400);
  const changed = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-00001',
      schedule_id: scheduled.payload.schedule_id,
      proposed_starts_at: 1_800_007_200,
      proposed_ends_at: 1_800_010_800,
      reason: 'Need a later studio morning'
    }
  });
  assert.equal(changed.response.status, 201);
  assert.equal(changed.payload.status, 'REQUESTED');
  assert.equal(changed.payload.self, true);
  assert.equal(changed.payload.identity_verification.enabled, false);
  assert.equal('participant_id' in changed.payload, false);
  const changeDetail = await call(
    env,
    `/api/app/artisan/schedules/change?change_id=${changed.payload.change_id}`,
    {token: maker.token}
  );
  assert.equal(changeDetail.response.status, 200);
  assert.equal(changeDetail.payload.reason, 'Need a later studio morning');
  const listedChanges = await call(env, '/api/app/artisan/schedules/changes', {token: maker.token});
  assert.equal(listedChanges.response.status, 200);
  assert.equal(listedChanges.payload.state, 'ready');
  const replayedChange = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-00001',
      schedule_id: scheduled.payload.schedule_id,
      proposed_starts_at: 1_800_007_200,
      proposed_ends_at: 1_800_010_800,
      reason: 'Need a later studio morning'
    }
  });
  assert.equal(replayedChange.response.status, 200);
  assert.equal(replayedChange.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/schedules/change', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/schedules/change?change_id=artisan-schg-missing-change-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/schedules/changes?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-schg-00004',
      schedule_id: scheduled.payload.schedule_id,
      reason: 'Need a later studio morning'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-00002',
      motor_level: 'DIAGNOSIS'
    }
  })).response.status, 400);
  const assessed = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-00001',
      motor_level: 'GUIDED',
      attention_level: 'SUPPORT',
      communication_level: 'INDEPENDENT',
      fine_motor_notes: 'Uses large grips',
      accommodations: ['large_controls', 'simple_view']
    }
  });
  assert.equal(assessed.response.status, 201);
  assert.equal(assessed.payload.status, 'DRAFT');
  assert.equal(assessed.payload.motor_level, 'GUIDED');
  assert.equal(assessed.payload.auto_assigned, false);
  assert.equal(assessed.payload.self, true);
  assert.equal(assessed.payload.identity_verification.enabled, false);
  assert.equal('assessor_subject' in assessed.payload, false);
  assert.equal('participant_id' in assessed.payload, false);
  const assessmentDetail = await call(
    env,
    `/api/app/artisan/assessment?assessment_id=${assessed.payload.assessment_id}`,
    {token: maker.token}
  );
  assert.equal(assessmentDetail.response.status, 200);
  assert.equal(assessmentDetail.payload.fine_motor_notes, 'Uses large grips');
  assert.deepEqual(assessmentDetail.payload.accommodations, ['large_controls', 'simple_view']);
  const listedAssessments = await call(env, '/api/app/artisan/assessments', {token: maker.token});
  assert.equal(listedAssessments.response.status, 200);
  assert.equal(listedAssessments.payload.state, 'ready');
  assert.equal(listedAssessments.payload.items[0].assessment_id, assessed.payload.assessment_id);
  const replayedAssessment = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-00001',
      motor_level: 'GUIDED',
      attention_level: 'SUPPORT',
      communication_level: 'INDEPENDENT',
      fine_motor_notes: 'Uses large grips',
      accommodations: ['large_controls', 'simple_view']
    }
  });
  assert.equal(replayedAssessment.response.status, 200);
  assert.equal(replayedAssessment.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-00003',
      accommodations: ['diagnosis']
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assessment', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assessment?assessment_id=artisan-skill-missing-assess-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/assessments?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-00004',
      motor_level: 'GUIDED'
    }
  })).response.status, 404);
  const submittedAssessment = await call(env, '/api/app/artisan/assessments/submit', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-submit-1',
      assessment_id: assessed.payload.assessment_id
    }
  });
  assert.equal(submittedAssessment.response.status, 200);
  assert.equal(submittedAssessment.payload.status, 'SUBMITTED');
  assert.equal(submittedAssessment.payload.auto_assigned, false);
  assert.equal(submittedAssessment.payload.identity_verification.enabled, false);
  const submittedAssessmentDetail = await call(
    env,
    `/api/app/artisan/assessment?assessment_id=${assessed.payload.assessment_id}`,
    {token: maker.token}
  );
  assert.equal(submittedAssessmentDetail.response.status, 200);
  assert.equal(submittedAssessmentDetail.payload.status, 'SUBMITTED');
  const replayedSubmit = await call(env, '/api/app/artisan/assessments/submit', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-submit-1',
      assessment_id: assessed.payload.assessment_id
    }
  });
  assert.equal(replayedSubmit.response.status, 200);
  assert.equal(replayedSubmit.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/assessments/submit', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-submit-2',
      assessment_id: assessed.payload.assessment_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/assessments/submit?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-assess-submit-3',
      assessment_id: assessed.payload.assessment_id
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-00002',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      assessment_id: assessed.payload.assessment_id,
      motor_requirement: 'INDEPENDENT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED'
    }
  })).response.status, 409);
  const linked = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      assessment_id: assessed.payload.assessment_id,
      motor_requirement: 'SUPPORT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED',
      selection_rationale: 'Large grips and simple view'
    }
  });
  assert.equal(linked.response.status, 201);
  assert.equal(linked.payload.auto_assigned, false);
  assert.equal(linked.payload.self, true);
  assert.equal(linked.payload.identity_verification.enabled, false);
  assert.equal('participant_id' in linked.payload, false);
  const abilityDetail = await call(
    env,
    `/api/app/artisan/ability?assignment_id=${assigned.payload.assignments[0].assignment_id}`,
    {token: maker.token}
  );
  assert.equal(abilityDetail.response.status, 200);
  assert.equal(abilityDetail.payload.motor_requirement, 'SUPPORT');
  const listedAbilities = await call(env, '/api/app/artisan/abilities', {token: maker.token});
  assert.equal(listedAbilities.response.status, 200);
  assert.equal(listedAbilities.payload.state, 'ready');
  const replayedAbility = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      assessment_id: assessed.payload.assessment_id,
      motor_requirement: 'SUPPORT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED',
      selection_rationale: 'Large grips and simple view'
    }
  });
  assert.equal(replayedAbility.response.status, 200);
  assert.equal(replayedAbility.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-00003',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      assessment_id: assessed.payload.assessment_id,
      motor_requirement: 'SUPPORT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/ability', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/ability?assignment_id=artisan-asg-missing-assign-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/abilities?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ability-00004',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      assessment_id: assessed.payload.assessment_id,
      motor_requirement: 'SUPPORT',
      attention_requirement: 'SUPPORT',
      communication_requirement: 'GUIDED'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00002',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'DIAGNOSIS',
      title: 'Invalid pack',
      steps: [{body: 'Tape the first edge'}]
    }
  })).response.status, 400);
  const packed = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'STEPPED',
      title: 'Studio edge steps',
      steps: [{body: 'Tape the first edge', visual_hint: 'Use the large grip'}]
    }
  });
  assert.equal(packed.response.status, 201);
  assert.equal(packed.payload.status, 'DRAFT');
  assert.equal(packed.payload.format, 'STEPPED');
  assert.equal(packed.payload.step_count, 1);
  assert.equal(packed.payload.self, true);
  assert.equal(packed.payload.identity_verification.enabled, false);
  assert.equal('content_hash' in packed.payload, false);
  const packDetail = await call(
    env,
    `/api/app/artisan/instruction?pack_id=${packed.payload.pack_id}`,
    {token: maker.token}
  );
  assert.equal(packDetail.response.status, 200);
  assert.equal(packDetail.payload.title, 'Studio edge steps');
  assert.equal(packDetail.payload.steps[0].visual_hint, 'Use the large grip');
  const listedPacks = await call(env, '/api/app/artisan/instructions', {token: maker.token});
  assert.equal(listedPacks.response.status, 200);
  assert.equal(listedPacks.payload.state, 'ready');
  assert.equal(listedPacks.payload.items[0].pack_id, packed.payload.pack_id);
  const replayedPack = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'STEPPED',
      title: 'Studio edge steps',
      steps: [{body: 'Tape the first edge', visual_hint: 'Use the large grip'}]
    }
  });
  assert.equal(replayedPack.response.status, 200);
  assert.equal(replayedPack.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00003',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'PAINT_BY_NUMBER',
      title: 'Duplicate pack',
      steps: [{body: 'Paint square one'}]
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00004',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'STEPPED',
      title: 'Empty steps',
      steps: []
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/instruction', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/instruction?pack_id=artisan-ipack-missing-pack-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/instructions?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-00005',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      format: 'STEPPED',
      title: 'Query pack',
      steps: [{body: 'Tape the first edge'}]
    }
  })).response.status, 404);
  const publishedPack = await call(env, '/api/app/artisan/instructions/publish', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-pub-0001',
      pack_id: packed.payload.pack_id
    }
  });
  assert.equal(publishedPack.response.status, 200);
  assert.equal(publishedPack.payload.status, 'PUBLISHED');
  assert.equal(publishedPack.payload.identity_verification.enabled, false);
  const publishedPackDetail = await call(
    env,
    `/api/app/artisan/instruction?pack_id=${packed.payload.pack_id}`,
    {token: maker.token}
  );
  assert.equal(publishedPackDetail.response.status, 200);
  assert.equal(publishedPackDetail.payload.status, 'PUBLISHED');
  const replayedPublish = await call(env, '/api/app/artisan/instructions/publish', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-pub-0001',
      pack_id: packed.payload.pack_id
    }
  });
  assert.equal(replayedPublish.response.status, 200);
  assert.equal(replayedPublish.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/instructions/publish', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-pub-0002',
      pack_id: packed.payload.pack_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/instructions/publish?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ipack-pub-0003',
      pack_id: packed.payload.pack_id
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skp-00002',
      title: '',
      summary: 'Large-grip studio steps',
      accessibility_notes: 'Use large controls'
    }
  })).response.status, 400);
  const publishedProgram = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skp-00001',
      title: 'Studio morning skills',
      summary: 'Large-grip studio steps',
      accessibility_notes: 'Use large controls'
    }
  });
  assert.equal(publishedProgram.response.status, 201);
  assert.equal(publishedProgram.payload.status, 'PUBLISHED');
  assert.equal(publishedProgram.payload.punitive_grading, false);
  assert.equal(publishedProgram.payload.faith_inferred, false);
  assert.equal(publishedProgram.payload.self, true);
  assert.equal('faith_scope' in publishedProgram.payload, false);
  const programDetail = await call(
    env,
    `/api/app/artisan/skills/program?program_id=${publishedProgram.payload.program_id}`,
    {token: maker.token}
  );
  assert.equal(programDetail.response.status, 200);
  assert.equal(programDetail.payload.title, 'Studio morning skills');
  const listedPrograms = await call(env, '/api/app/artisan/skills/programs', {token: maker.token});
  assert.equal(listedPrograms.response.status, 200);
  assert.equal(listedPrograms.payload.state, 'ready');
  const replayedProgram = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skp-00001',
      title: 'Studio morning skills',
      summary: 'Large-grip studio steps',
      accessibility_notes: 'Use large controls'
    }
  });
  assert.equal(replayedProgram.response.status, 200);
  assert.equal(replayedProgram.payload.idempotent, true);
  const enrolled = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ske-00001',
      program_id: publishedProgram.payload.program_id
    }
  });
  assert.equal(enrolled.response.status, 201);
  assert.equal(enrolled.payload.status, 'ENROLLED');
  assert.equal(enrolled.payload.self, true);
  assert.equal('participant_id' in enrolled.payload, false);
  const enrollmentDetail = await call(
    env,
    `/api/app/artisan/skills/enrollment?enrollment_id=${enrolled.payload.enrollment_id}`,
    {token: maker.token}
  );
  assert.equal(enrollmentDetail.response.status, 200);
  assert.equal(enrollmentDetail.payload.program_id, publishedProgram.payload.program_id);
  const listedEnrollments = await call(env, '/api/app/artisan/skills/enrollments', {token: maker.token});
  assert.equal(listedEnrollments.response.status, 200);
  assert.equal(listedEnrollments.payload.state, 'ready');
  const replayedEnroll = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ske-00001',
      program_id: publishedProgram.payload.program_id
    }
  });
  assert.equal(replayedEnroll.response.status, 200);
  assert.equal(replayedEnroll.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ske-00002',
      program_id: publishedProgram.payload.program_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/skills/program', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/skills/program?program_id=artisan-skp-missing-program-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/enrollment', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/skills/enrollment?enrollment_id=artisan-ske-missing-enroll-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/programs?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skp-00003',
      title: 'Studio morning skills',
      summary: 'Large-grip studio steps',
      accessibility_notes: 'Use large controls'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/enrollments?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-ske-00003',
      program_id: publishedProgram.payload.program_id
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skm-00002',
      program_id: publishedProgram.payload.program_id,
      step_order: 0,
      title: 'Tape the first edge',
      body_summary: 'Hold the large grip and press slowly'
    }
  })).response.status, 400);
  const addedModule = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skm-00001',
      program_id: publishedProgram.payload.program_id,
      step_order: 1,
      title: 'Tape the first edge',
      body_summary: 'Hold the large grip and press slowly',
      optional_milestone_label: 'First edge taped'
    }
  });
  assert.equal(addedModule.response.status, 201);
  assert.equal(addedModule.payload.status, 'PUBLISHED');
  assert.equal(addedModule.payload.punitive_grading, false);
  assert.equal(addedModule.payload.faith_inferred, false);
  assert.equal('faith_scope' in addedModule.payload, false);
  const moduleDetail = await call(
    env,
    `/api/app/artisan/skills/module?module_id=${addedModule.payload.module_id}`,
    {token: maker.token}
  );
  assert.equal(moduleDetail.response.status, 200);
  assert.equal(moduleDetail.payload.title, 'Tape the first edge');
  const listedModules = await call(env, '/api/app/artisan/skills/modules', {token: maker.token});
  assert.equal(listedModules.response.status, 200);
  assert.equal(listedModules.payload.state, 'ready');
  const replayedModule = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skm-00001',
      program_id: publishedProgram.payload.program_id,
      step_order: 1,
      title: 'Tape the first edge',
      body_summary: 'Hold the large grip and press slowly',
      optional_milestone_label: 'First edge taped'
    }
  });
  assert.equal(replayedModule.response.status, 200);
  assert.equal(replayedModule.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skm-00003',
      program_id: publishedProgram.payload.program_id,
      step_order: 1,
      title: 'Tape the second edge',
      body_summary: 'Hold the large grip and press slowly'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00002',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'GRADED'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00003',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'STARTED',
      grade_score: 100
    }
  })).response.status, 400);
  const recordedProgress = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00001',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'STARTED'
    }
  });
  assert.equal(recordedProgress.response.status, 201);
  assert.equal(recordedProgress.payload.status, 'STARTED');
  assert.equal(recordedProgress.payload.punitive_grading, false);
  assert.equal(recordedProgress.payload.self, true);
  assert.equal('grade_score' in recordedProgress.payload, false);
  const progressDetail = await call(
    env,
    `/api/app/artisan/skills/progress/item?progress_id=${recordedProgress.payload.progress_id}`,
    {token: maker.token}
  );
  assert.equal(progressDetail.response.status, 200);
  assert.equal(progressDetail.payload.module_id, addedModule.payload.module_id);
  const listedProgress = await call(env, '/api/app/artisan/skills/progress', {token: maker.token});
  assert.equal(listedProgress.response.status, 200);
  assert.equal(listedProgress.payload.state, 'ready');
  const replayedProgress = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00001',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'STARTED'
    }
  });
  assert.equal(replayedProgress.response.status, 200);
  assert.equal(replayedProgress.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00004',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'COMPLETED'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/skills/module', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/skills/module?module_id=artisan-skm-missing-module-01', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/progress/item', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/skills/progress/item?progress_id=artisan-skg-missing-progress1', {token: maker.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/modules?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skm-00004',
      program_id: publishedProgram.payload.program_id,
      step_order: 2,
      title: 'Tape the second edge',
      body_summary: 'Hold the large grip and press slowly'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/skills/progress?foo=1', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-skg-00005',
      enrollment_id: enrolled.payload.enrollment_id,
      module_id: addedModule.payload.module_id,
      status: 'STARTED'
    }
  })).response.status, 404);
  const helped = await call(env, '/api/app/artisan/assignments/respond', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-help-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      action: 'REQUEST_HELP'
    }
  });
  assert.equal(helped.response.status, 200);
  assert.equal(helped.payload.support_needed, true);
  const helpedDetail = await call(
    env,
    `/api/app/artisan/assignment?assignment_id=${helped.payload.assignment_id}`,
    {token: maker.token}
  );
  assert.equal(helpedDetail.response.status, 200);
  assert.equal(helpedDetail.payload.support_needed, true);
  await createArtisanAssignment(env.DB, {
    requestId: 'http-artisan-asg-00002',
    participantId: profiled.payload.participant.participant_id,
    title: 'HTTP declined task'
  }, {subject: ownerSubject, ownerSubject});
  const offeredAgain = await call(env, '/api/app/artisan/workspace', {token: maker.token});
  const declinedOffer = offeredAgain.payload.assignments.find((item) => item.status === 'OFFERED');
  const declined = await call(env, '/api/app/artisan/assignments/respond', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-dec-00001',
      assignment_id: declinedOffer.assignment_id,
      action: 'DECLINE'
    }
  });
  assert.equal(declined.response.status, 200);
  assert.equal(declined.payload.status, 'DECLINED');
  const declinedDetail = await call(
    env,
    `/api/app/artisan/assignment?assignment_id=${declined.payload.assignment_id}`,
    {token: maker.token}
  );
  assert.equal(declinedDetail.response.status, 200);
  assert.equal(declinedDetail.payload.status, 'DECLINED');
  const offerBody = {
    request_id: 'http-asg-offer-0001',
    participant_id: profiled.payload.participant.participant_id,
    title: 'HTTP offered task'
  };
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: maker.token,
    body: {...offerBody, request_id: 'http-asg-offer-maker'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {...offerBody, request_id: 'http-asg-offer-hebr1', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {...offerBody, request_id: 'http-asg-offer-mail1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {...offerBody, request_id: 'http-asg-offer-pay01', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {...offerBody, request_id: 'http-asg-offer-file1', object_key: 'photos/task.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {...offerBody, request_id: 'http-asg-offer-miss1', participant_id: 'artisan-part-missing-person01'}
  })).response.status, 404);
  const offeredAssignment = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: offerBody
  });
  assert.equal(offeredAssignment.response.status, 201);
  assert.equal(offeredAssignment.payload.status, 'OFFERED');
  assert.equal(offeredAssignment.payload.title, 'HTTP offered task');
  assert.equal(offeredAssignment.payload.support_needed, false);
  assert.equal(offeredAssignment.payload.live_email_sent, false);
  assert.equal(offeredAssignment.payload.live_payment_executed, false);
  assert.equal(offeredAssignment.payload.payment_executed, false);
  assert.equal(JSON.stringify(offeredAssignment.payload).includes('price'), false);
  const offerReplay = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: ownerToken,
    body: offerBody
  });
  assert.equal(offerReplay.response.status, 200);
  assert.equal(offerReplay.payload.idempotent, true);
  const ownerDecisionBody = {
    request_id: 'http-asg-decide-0001',
    assignment_id: offeredAssignment.payload.assignment_id,
    action: 'ACCEPT'
  };
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: maker.token,
    body: ownerDecisionBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: ownerDecisionBody
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'short'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'http-asg-decide-act', action: 'PUBLISH'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'http-asg-decide-miss', assignment_id: 'artisan-asg-missing-assignment01'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'http-asg-decide-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'http-asg-decide-pay', live_payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, request_id: 'http-asg-decide-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, photo: 'bench.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-asg-decide-again',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      action: 'ACCEPT'
    }
  })).response.status, 409);
  const savedOwnerDecision = await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: ownerDecisionBody
  });
  assert.equal(savedOwnerDecision.response.status, 201);
  assert.equal(savedOwnerDecision.payload.assignment_id, offeredAssignment.payload.assignment_id);
  assert.equal(savedOwnerDecision.payload.title, 'HTTP offered task');
  assert.equal(savedOwnerDecision.payload.status, 'ACCEPTED');
  assert.equal(savedOwnerDecision.payload.support_needed, false);
  assert.equal(savedOwnerDecision.payload.faith_scope, 'CATHOLIC');
  assert.equal(savedOwnerDecision.payload.live_email_sent, false);
  assert.equal(savedOwnerDecision.payload.live_payment_executed, false);
  assert.equal(savedOwnerDecision.payload.live_payroll_executed, false);
  assert.equal(savedOwnerDecision.payload.payment_executed, false);
  assert.equal(savedOwnerDecision.payload.catalog_published, false);
  assert.equal(savedOwnerDecision.payload.idempotent, false);
  assert.equal(JSON.stringify(savedOwnerDecision.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(savedOwnerDecision.payload).includes('participant_id'), false);
  const ownerDecisionReplay = await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: ownerDecisionBody
  });
  assert.equal(ownerDecisionReplay.response.status, 200);
  assert.equal(ownerDecisionReplay.payload.assignment_id, savedOwnerDecision.payload.assignment_id);
  assert.equal(ownerDecisionReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    token: ownerToken,
    body: {...ownerDecisionBody, action: 'DECLINE'}
  })).response.status, 409);
  const ownerDecisionDetail = await call(
    env,
    `/api/app/artisan/assignment?assignment_id=${offeredAssignment.payload.assignment_id}`,
    {token: maker.token}
  );
  assert.equal(ownerDecisionDetail.response.status, 200);
  assert.equal(ownerDecisionDetail.payload.status, 'ACCEPTED');
  assert.equal(ownerDecisionDetail.payload.title, 'HTTP offered task');
  const submitted = await call(env, '/api/app/artisan/submissions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sub-00001',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      note: 'HTTP sandbox note'
    }
  });
  assert.equal(submitted.response.status, 201);
  assert.equal(submitted.payload.status, 'RECEIVED');
  assert.equal((await call(env, '/api/app/artisan/submissions/queue', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED', {token: maker.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=PUBLISHED', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED&storefront_key=HEBREW_JEWISH', {
    token: ownerToken
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED&live_email_sent=true', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const submissionQueue = await call(env, '/api/app/artisan/submissions/queue?status=RECEIVED', {token: ownerToken});
  assert.equal(submissionQueue.response.status, 200);
  assert.equal(submissionQueue.payload.state, 'ready');
  assert.equal(submissionQueue.payload.file_uploaded, false);
  assert.equal(submissionQueue.payload.catalog_published, false);
  assert.equal(submissionQueue.payload.live_email_sent, false);
  assert.equal(submissionQueue.payload.payment_executed, false);
  assert.equal(submissionQueue.payload.faith_scope, 'CATHOLIC');
  assert.equal(submissionQueue.payload.items.some((item) => (
    item.submission_id === submitted.payload.submission_id
    && item.status === 'RECEIVED'
    && item.note === 'HTTP sandbox note'
  )), true);
  assert.equal(JSON.stringify(submissionQueue.payload).includes('media_object_key'), false);
  assert.equal(JSON.stringify(submissionQueue.payload).includes('participant_id'), false);
  assert.equal(JSON.stringify(submissionQueue.payload).includes('content_hash'), false);
  const submissionDetail = await call(
    env,
    `/api/app/artisan/submission?submission_id=${submitted.payload.submission_id}`,
    {token: maker.token}
  );
  assert.equal(submissionDetail.response.status, 200);
  assert.equal(submissionDetail.payload.note, 'HTTP sandbox note');
  assert.equal(submissionDetail.payload.identity_verification.enabled, false);
  assert.equal((await call(env, '/api/app/artisan/submission?submission_id=artisan-sub-missing-submission01', {token: maker.token})).response.status, 404);
  const listedSubmissions = await call(env, '/api/app/artisan/submissions', {token: maker.token});
  assert.equal(listedSubmissions.response.status, 200);
  assert.equal(listedSubmissions.payload.state, 'ready');
  assert.equal(listedSubmissions.payload.items[0].submission_id, submitted.payload.submission_id);
  const emptyReviews = await call(env, '/api/app/artisan/reviews', {token: maker.token});
  assert.equal(emptyReviews.response.status, 200);
  assert.equal(emptyReviews.payload.state, 'empty');
  assert.equal(emptyReviews.payload.file_uploaded, false);
  assert.equal((await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-qc-maker',
      submission_id: submitted.payload.submission_id,
      decision: 'CHANGES_REQUIRED',
      feedback: 'Maker cannot review.'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-qc-photo',
      submission_id: submitted.payload.submission_id,
      decision: 'CHANGES_REQUIRED',
      feedback: 'Would attach a photo.',
      photo: 'panel.jpg'
    }
  })).response.status, 400);
  const reviewedSubmission = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-qc-0001',
      submission_id: submitted.payload.submission_id,
      decision: 'CHANGES_REQUIRED',
      feedback: 'Strengthen the border contrast. Photos stay off.'
    }
  });
  assert.equal(reviewedSubmission.response.status, 201);
  assert.equal(reviewedSubmission.payload.decision, 'CHANGES_REQUIRED');
  assert.equal(reviewedSubmission.payload.file_uploaded, false);
  assert.equal('media_object_key' in reviewedSubmission.payload, false);
  const listedReviews = await call(env, '/api/app/artisan/reviews', {token: maker.token});
  assert.equal(listedReviews.payload.items[0].review_id, reviewedSubmission.payload.review_id);
  const qcReviewDetail = await call(
    env,
    `/api/app/artisan/review?review_id=${reviewedSubmission.payload.review_id}`,
    {token: maker.token}
  );
  assert.equal(qcReviewDetail.response.status, 200);
  assert.equal(qcReviewDetail.payload.feedback.includes('border contrast'), true);
  assert.equal((await call(env, '/api/app/artisan/review', {token: maker.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-qc-hebrew',
      submission_id: submitted.payload.submission_id,
      decision: 'APPROVE',
      feedback: 'Would invent Hebrew goods.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  const rightsSubmission = await call(env, '/api/app/artisan/submissions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sub-rights1',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      note: 'HTTP rights note'
    }
  });
  assert.equal(rightsSubmission.response.status, 201);
  assert.equal((await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-qc-rights1',
      submission_id: rightsSubmission.payload.submission_id,
      decision: 'APPROVE',
      feedback: 'QC approved for a private artifact.'
    }
  })).response.status, 201);
  const artifactBody = {
    request_id: 'http-artisan-artf-0001',
    submission_id: rightsSubmission.payload.submission_id,
    title: 'HTTP practice panel'
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: maker.token,
    body: artifactBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-miss', submission_id: 'artisan-sub-missing-submission01'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-open', submission_id: submitted.payload.submission_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-pub', public_title: 'Public panel'}
  })).response.status, 400);
  const createdArtifact = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: artifactBody
  });
  assert.equal(createdArtifact.response.status, 201);
  assert.equal(createdArtifact.payload.submission_id, rightsSubmission.payload.submission_id);
  assert.equal(createdArtifact.payload.title, 'HTTP practice panel');
  assert.equal(createdArtifact.payload.rights_status, 'PENDING');
  assert.equal(createdArtifact.payload.consent_status, 'NONE');
  assert.equal(createdArtifact.payload.catalog_unassigned, true);
  assert.equal(createdArtifact.payload.catalog_published, false);
  assert.equal(createdArtifact.payload.payment_executed, false);
  assert.equal(createdArtifact.payload.live_email_sent, false);
  assert.equal(createdArtifact.payload.idempotent, false);
  assert.equal('participant_id' in createdArtifact.payload, false);
  assert.equal(JSON.stringify(createdArtifact.payload).includes('content_hash'), false);
  const artifactReplay = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: artifactBody
  });
  assert.equal(artifactReplay.response.status, 200);
  assert.equal(artifactReplay.payload.artifact_id, createdArtifact.payload.artifact_id);
  assert.equal(artifactReplay.payload.catalog_unassigned, true);
  assert.equal(artifactReplay.payload.catalog_published, false);
  assert.equal(artifactReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, title: 'HTTP practice panel revised'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {...artifactBody, request_id: 'http-artisan-artf-again'}
  })).response.status, 409);
  const rightsArtifact = createdArtifact.payload;
  const otherRightsSubmission = await call(env, '/api/app/artisan/submissions', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-artisan-sub-rights2',
      assignment_id: assigned.payload.assignments[0].assignment_id,
      note: 'HTTP rights note two'
    }
  });
  assert.equal(otherRightsSubmission.response.status, 201);
  assert.equal((await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-qc-rights2',
      submission_id: otherRightsSubmission.payload.submission_id,
      decision: 'APPROVE',
      feedback: 'QC approved for a second private artifact.'
    }
  })).response.status, 201);
  const otherRightsArtifact = await createArtisanArtifact(env.DB, {
    requestId: 'http-artisan-artf-0002',
    submissionId: otherRightsSubmission.payload.submission_id,
    title: 'HTTP practice panel two'
  }, {subject: ownerSubject, ownerSubject});
  const rightsBody = {
    request_id: 'http-rights-clear-0001',
    artifact_id: rightsArtifact.artifact_id
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: maker.token,
    body: rightsBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, request_id: 'http-rights-clear-miss', artifact_id: 'artisan-artf-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, request_id: 'http-rights-clear-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, request_id: 'http-rights-clear-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, request_id: 'http-rights-clear-mail', live_email_sent: true}
  })).response.status, 400);
  const clearedRights = await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: rightsBody
  });
  assert.equal(clearedRights.response.status, 201);
  assert.equal(clearedRights.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(clearedRights.payload.rights_status, 'CLEARED');
  assert.equal(clearedRights.payload.consent_status, 'ITEM_SPECIFIC');
  assert.equal(clearedRights.payload.disability_exposed, false);
  assert.equal(clearedRights.payload.faith_inferred, false);
  assert.equal(clearedRights.payload.catalog_published, false);
  assert.equal(clearedRights.payload.payment_executed, false);
  assert.equal(clearedRights.payload.live_email_sent, false);
  assert.equal(clearedRights.payload.idempotent, false);
  assert.equal(JSON.stringify(clearedRights.payload).includes('content_hash'), false);
  const clearedReplay = await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: rightsBody
  });
  assert.equal(clearedReplay.response.status, 200);
  assert.equal(clearedReplay.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(clearedReplay.payload.rights_status, 'CLEARED');
  assert.equal(clearedReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts/rights-clear', {
    method: 'POST',
    token: ownerToken,
    body: {...rightsBody, artifact_id: otherRightsArtifact.artifact_id}
  })).response.status, 409);
  const draftBody = {
    request_id: 'http-artisan-pub-0001',
    artifact_id: rightsArtifact.artifact_id,
    public_title: 'HTTP practice draft',
    content_classification: 'NEUTRAL'
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: maker.token,
    body: draftBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-miss', artifact_id: 'artisan-artf-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-jew', content_classification: 'JEWISH_RELIGIOUS_CULTURAL'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-live', published: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-stat', status: 'PUBLISHED'}
  })).response.status, 400);
  const createdDraft = await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: draftBody
  });
  assert.equal(createdDraft.response.status, 201);
  assert.equal(createdDraft.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(createdDraft.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(createdDraft.payload.status, 'DRAFT');
  assert.equal(createdDraft.payload.content_classification, 'NEUTRAL');
  assert.equal(createdDraft.payload.published, false);
  assert.equal(createdDraft.payload.dual_default, false);
  assert.equal(createdDraft.payload.catalog_published, false);
  assert.equal(createdDraft.payload.payment_executed, false);
  assert.equal(createdDraft.payload.live_email_sent, false);
  assert.equal(createdDraft.payload.idempotent, false);
  assert.equal(JSON.stringify(createdDraft.payload).includes('content_hash'), false);
  const draftReplay = await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: draftBody
  });
  assert.equal(draftReplay.response.status, 200);
  assert.equal(draftReplay.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(draftReplay.payload.status, 'DRAFT');
  assert.equal(draftReplay.payload.published, false);
  assert.equal(draftReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, public_title: 'HTTP practice draft revised'}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {...draftBody, request_id: 'http-artisan-pub-again'}
  })).response.status, 409);
  const heldDraft = await call(env, '/api/app/artisan/artifacts/publications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-artisan-pub-held',
      artifact_id: otherRightsArtifact.artifact_id,
      public_title: 'HTTP held draft',
      content_classification: 'NEUTRAL'
    }
  });
  assert.equal(heldDraft.response.status, 201);
  assert.equal(heldDraft.payload.status, 'DRAFT');
  const reviewBody = {
    request_id: 'http-artisan-review-0001',
    publication_id: createdDraft.payload.publication_id
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: maker.token,
    body: reviewBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-miss', publication_id: 'artisan-pub-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-held', publication_id: heldDraft.payload.publication_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-live', published: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-stat', status: 'PUBLISHED'}
  })).response.status, 400);
  const reviewedDraft = await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: reviewBody
  });
  assert.equal(reviewedDraft.response.status, 201);
  assert.equal(reviewedDraft.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(reviewedDraft.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(reviewedDraft.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(reviewedDraft.payload.status, 'CONTENT_REVIEW');
  assert.equal(reviewedDraft.payload.published, false);
  assert.equal(reviewedDraft.payload.catalog_published, false);
  assert.equal(reviewedDraft.payload.disability_exposed, false);
  assert.equal(reviewedDraft.payload.faith_inferred, false);
  assert.equal(reviewedDraft.payload.payment_executed, false);
  assert.equal(reviewedDraft.payload.live_email_sent, false);
  assert.equal(reviewedDraft.payload.idempotent, false);
  assert.equal(JSON.stringify(reviewedDraft.payload).includes('content_hash'), false);
  const reviewReplay = await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: reviewBody
  });
  assert.equal(reviewReplay.response.status, 200);
  assert.equal(reviewReplay.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(reviewReplay.payload.status, 'CONTENT_REVIEW');
  assert.equal(reviewReplay.payload.published, false);
  assert.equal(reviewReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/content-review', {
    method: 'POST',
    token: ownerToken,
    body: {...reviewBody, request_id: 'http-artisan-review-next'}
  })).response.status, 409);
  const catalogApproveBody = {
    request_id: 'http-artisan-approve-0001',
    publication_id: createdDraft.payload.publication_id
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: maker.token,
    body: catalogApproveBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-miss', publication_id: 'artisan-pub-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-draft', publication_id: heldDraft.payload.publication_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-live', published: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-stat', status: 'PUBLISHED'}
  })).response.status, 400);
  const approvedDraft = await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: catalogApproveBody
  });
  assert.equal(approvedDraft.response.status, 201);
  assert.equal(approvedDraft.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(approvedDraft.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(approvedDraft.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(approvedDraft.payload.status, 'APPROVED');
  assert.equal(approvedDraft.payload.published, false);
  assert.equal(approvedDraft.payload.catalog_published, false);
  assert.equal(approvedDraft.payload.disability_exposed, false);
  assert.equal(approvedDraft.payload.faith_inferred, false);
  assert.equal(approvedDraft.payload.payment_executed, false);
  assert.equal(approvedDraft.payload.live_email_sent, false);
  assert.equal(approvedDraft.payload.idempotent, false);
  assert.equal(JSON.stringify(approvedDraft.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(approvedDraft.payload).includes('PUBLISHED'), false);
  const catalogApproveReplay = await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: catalogApproveBody
  });
  assert.equal(catalogApproveReplay.response.status, 200);
  assert.equal(catalogApproveReplay.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(catalogApproveReplay.payload.status, 'APPROVED');
  assert.equal(catalogApproveReplay.payload.published, false);
  assert.equal(catalogApproveReplay.payload.catalog_published, false);
  assert.equal(catalogApproveReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogApproveBody, request_id: 'http-artisan-approve-next'}
  })).response.status, 409);
  const catalogGateBody = {
    request_id: 'http-artisan-catalog-0001',
    publication_id: createdDraft.payload.publication_id
  };
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: maker.token,
    body: catalogGateBody
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-miss', publication_id: 'artisan-pub-missing-000000000001'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-draft', publication_id: heldDraft.payload.publication_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-hebr', storefront_key: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-pay', payment_executed: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, photo: 'panel.jpg'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-mail', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-live', published: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-stat', status: 'PUBLISHED'}
  })).response.status, 400);
  const catalogGated = await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: catalogGateBody
  });
  assert.equal(catalogGated.response.status, 201);
  assert.equal(catalogGated.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(catalogGated.payload.artifact_id, rightsArtifact.artifact_id);
  assert.equal(catalogGated.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(catalogGated.payload.status, 'CATALOG_APPROVED');
  assert.equal(catalogGated.payload.published, false);
  assert.equal(catalogGated.payload.catalog_published, false);
  assert.equal(catalogGated.payload.disability_exposed, false);
  assert.equal(catalogGated.payload.faith_inferred, false);
  assert.equal(catalogGated.payload.payment_executed, false);
  assert.equal(catalogGated.payload.live_email_sent, false);
  assert.equal(catalogGated.payload.idempotent, false);
  assert.equal(JSON.stringify(catalogGated.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(catalogGated.payload).includes('PUBLISHED'), false);
  assert.equal((await env.DB.prepare(
    'SELECT status FROM artisan_catalog_publications WHERE id=?'
  ).bind(createdDraft.payload.publication_id).first()).status, 'CATALOG_APPROVED');
  const catalogGateReplay = await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: catalogGateBody
  });
  assert.equal(catalogGateReplay.response.status, 200);
  assert.equal(catalogGateReplay.payload.publication_id, createdDraft.payload.publication_id);
  assert.equal(catalogGateReplay.payload.status, 'CATALOG_APPROVED');
  assert.equal(catalogGateReplay.payload.published, false);
  assert.equal(catalogGateReplay.payload.catalog_published, false);
  assert.equal(catalogGateReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/artisan/artifacts/publications/catalog-approve', {
    method: 'POST',
    token: ownerToken,
    body: {...catalogGateBody, request_id: 'http-artisan-catalog-next'}
  })).response.status, 409);
  assert.equal((await env.DB.prepare(
    'SELECT status FROM artisan_catalog_publications WHERE id=?'
  ).bind(createdDraft.payload.publication_id).first()).status, 'CATALOG_APPROVED');

  await createVaultProject(env.DB, {
    requestId: 'http-vault-create-0001',
    publicSlug: 'http-private-vault',
    displayName: 'HTTP vault',
    ownerSubject: contributorSubject
  }, {subject: contributorSubject, ownerSubject: contributorSubject});
  const vault = await call(env, '/api/app/vault', {token: contributor.token});
  assert.equal(vault.response.status, 200);
  assert.equal(vault.payload.state, 'ready');
  const emptyFolders = await call(
    env,
    `/api/app/vault/folders?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(emptyFolders.response.status, 200);
  assert.equal(emptyFolders.payload.state, 'empty');
  const emptyProject = await call(
    env,
    `/api/app/vault/project?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(emptyProject.response.status, 200);
  assert.equal(emptyProject.payload.state, 'empty');
  assert.equal(emptyProject.payload.file_uploaded, false);
  const folder = await call(env, '/api/app/vault/folders', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-folder-0001',
      project_id: vault.payload.items[0].project_id,
      display_name: 'HTTP folder'
    }
  });
  assert.equal(folder.response.status, 201);
  assert.equal(folder.payload.display_name, 'HTTP folder');
  const emptyFolder = await call(env, `/api/app/vault/folder?folder_id=${folder.payload.folder_id}`, {
    token: contributor.token
  });
  assert.equal(emptyFolder.response.status, 200);
  assert.equal(emptyFolder.payload.state, 'empty');
  assert.equal(emptyFolder.payload.file_uploaded, false);
  const document = await call(env, '/api/app/vault/documents', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-doc-000001',
      project_id: vault.payload.items[0].project_id,
      folder_id: folder.payload.folder_id,
      title: 'HTTP notes'
    }
  });
  assert.equal(document.response.status, 201);
  assert.equal(document.payload.approval_state, 'DRAFT');
  const documentDetail = await call(env, `/api/app/vault/document?document_id=${document.payload.document_id}`, {
    token: contributor.token
  });
  assert.equal(documentDetail.response.status, 200);
  assert.equal(documentDetail.payload.title, 'HTTP notes');
  assert.equal(documentDetail.payload.approval_state, 'DRAFT');
  assert.equal(documentDetail.payload.faith_inferred, false);
  assert.equal(documentDetail.payload.file_uploaded, false);
  const versions = await call(env, `/api/app/vault/document/versions?document_id=${document.payload.document_id}`, {
    token: contributor.token
  });
  assert.equal(versions.response.status, 200);
  assert.equal(versions.payload.file_uploaded, false);
  const versionDetail = await call(
    env,
    `/api/app/vault/document/version?version_id=${versions.payload.versions[0].version_id}`,
    {token: contributor.token}
  );
  assert.equal(versionDetail.response.status, 200);
  assert.equal(versionDetail.payload.file_uploaded, false);
  const listedFolders = await call(
    env,
    `/api/app/vault/folders?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(listedFolders.payload.state, 'ready');
  const listedDocuments = await call(
    env,
    `/api/app/vault/documents?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(listedDocuments.payload.state, 'ready');
  assert.equal(versions.payload.versions[0].file_uploaded, false);
  const folderDetail = await call(env, `/api/app/vault/folder?folder_id=${folder.payload.folder_id}`, {
    token: contributor.token
  });
  assert.equal(folderDetail.response.status, 200);
  assert.equal(folderDetail.payload.state, 'ready');
  assert.equal(folderDetail.payload.file_uploaded, false);
  assert.equal((await call(env, '/api/app/vault/folder?folder_id=vault-fld-missing-folder-00001', {token: contributor.token})).response.status, 404);
  const projectDetail = await call(
    env,
    `/api/app/vault/project?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(projectDetail.response.status, 200);
  assert.equal(projectDetail.payload.state, 'ready');
  assert.equal(projectDetail.payload.file_uploaded, false);
  assert.equal((await call(env, '/api/app/vault/project?project_id=vault-prj-missing-project-00001', {token: contributor.token})).response.status, 404);
  const vaultSubmitted = await call(env, '/api/app/vault/document/submit', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-submit-0001',
      document_id: document.payload.document_id
    }
  });
  assert.equal(vaultSubmitted.response.status, 200);
  assert.equal(vaultSubmitted.payload.approval_state, 'SUBMITTED');
  assert.equal(vaultSubmitted.payload.file_uploaded, false);
  assert.equal(vaultSubmitted.payload.live_storage, false);
  assert.equal(vaultSubmitted.payload.object_key, undefined);
  const submittedVersion = await call(
    env,
    `/api/app/vault/document/version?version_id=${vaultSubmitted.payload.version_id}`,
    {token: contributor.token}
  );
  assert.equal(submittedVersion.response.status, 200);
  assert.equal(submittedVersion.payload.approval_state, 'SUBMITTED');
  assert.equal((await call(env, '/api/app/vault/document/submit', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-vault-submit-0002', document_id: document.payload.document_id}
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/vault/document/submit', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-vault-submit-0003'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/document/submit', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-vault-submit-0004', document_id: 'vault-doc-missing-document-01'}
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/document/submit?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {request_id: 'http-vault-submit-0005', document_id: document.payload.document_id}
  })).response.status, 404);
  const vacantArchives = await call(env, '/api/app/vault/archives', {token: contributor.token});
  assert.equal(vacantArchives.response.status, 200);
  assert.equal(vacantArchives.payload.state, 'empty');
  const vacantApprovals = await call(env, '/api/app/vault/approvals', {token: contributor.token});
  assert.equal(vacantApprovals.response.status, 200);
  assert.equal(vacantApprovals.payload.state, 'empty');
  const vacantBackups = await call(env, '/api/app/vault/backups', {token: contributor.token});
  assert.equal(vacantBackups.response.status, 200);
  assert.equal(vacantBackups.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/vault/document/restore', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-restore-0003',
      document_id: document.payload.document_id,
      reason: 'Sandbox restore'
    }
  })).response.status, 404);
  const openedApproval = await call(env, '/api/app/vault/approvals', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-approval-0001',
      document_id: document.payload.document_id
    }
  });
  assert.equal(openedApproval.response.status, 201);
  assert.equal(openedApproval.payload.state, 'OPEN');
  assert.equal(openedApproval.payload.file_uploaded, false);
  assert.equal(openedApproval.payload.live_storage, false);
  assert.equal(openedApproval.payload.self, true);
  assert.equal('assigned_reviewer_subject' in openedApproval.payload, false);
  const vaultApprovalDetail = await call(
    env,
    `/api/app/vault/approval?run_id=${openedApproval.payload.run_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultApprovalDetail.response.status, 200);
  assert.equal(vaultApprovalDetail.payload.run_id, openedApproval.payload.run_id);
  const listedApprovals = await call(env, '/api/app/vault/approvals', {token: contributor.token});
  assert.equal(listedApprovals.response.status, 200);
  assert.equal(listedApprovals.payload.state, 'ready');
  const replayedApproval = await call(env, '/api/app/vault/approvals', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-approval-0001',
      document_id: document.payload.document_id
    }
  });
  assert.equal(replayedApproval.response.status, 200);
  assert.equal(replayedApproval.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/approval', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/approval?run_id=vault-apr-missing-approval-01', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/approvals?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-approval-0002',
      document_id: document.payload.document_id
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/approvals/decide', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0003',
      run_id: openedApproval.payload.run_id,
      decision: 'MAYBE',
      reason: 'Sandbox decision'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/approvals/decide', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0004',
      run_id: openedApproval.payload.run_id,
      decision: 'APPROVED',
      reason: ''
    }
  })).response.status, 400);
  const vaultDecided = await call(env, '/api/app/vault/approvals/decide', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0001',
      run_id: openedApproval.payload.run_id,
      decision: 'APPROVED',
      reason: 'Sandbox decision'
    }
  });
  assert.equal(vaultDecided.response.status, 200);
  assert.equal(vaultDecided.payload.state, 'DECIDED');
  assert.equal(vaultDecided.payload.decision, 'APPROVED');
  assert.equal(vaultDecided.payload.file_uploaded, false);
  assert.equal(vaultDecided.payload.live_storage, false);
  assert.equal(vaultDecided.payload.self, true);
  assert.equal('decided_by_subject' in vaultDecided.payload, false);
  const vaultDecidedDetail = await call(
    env,
    `/api/app/vault/approval?run_id=${vaultDecided.payload.run_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultDecidedDetail.response.status, 200);
  assert.equal(vaultDecidedDetail.payload.state, 'DECIDED');
  const replayedDecide = await call(env, '/api/app/vault/approvals/decide', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0001',
      run_id: openedApproval.payload.run_id,
      decision: 'APPROVED',
      reason: 'Sandbox decision'
    }
  });
  assert.equal(replayedDecide.response.status, 200);
  assert.equal(replayedDecide.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/approvals/decide', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0002',
      run_id: openedApproval.payload.run_id,
      decision: 'REJECTED',
      reason: 'Second decision'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/vault/approvals/decide?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-decide-0005',
      run_id: openedApproval.payload.run_id,
      decision: 'APPROVED',
      reason: 'Query decide'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/document/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-archive-0003',
      document_id: document.payload.document_id,
      reason: ''
    }
  })).response.status, 400);
  const archived = await call(env, '/api/app/vault/document/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-archive-0001',
      document_id: document.payload.document_id,
      reason: 'Sandbox retention close'
    }
  });
  assert.equal(archived.response.status, 201);
  assert.equal(archived.payload.state, 'ARCHIVED');
  assert.equal(archived.payload.file_uploaded, false);
  assert.equal(archived.payload.live_storage, false);
  assert.equal(archived.payload.self, true);
  assert.equal('authority_subject' in archived.payload, false);
  const vaultArchiveDetail = await call(
    env,
    `/api/app/vault/archive?archive_id=${archived.payload.archive_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultArchiveDetail.response.status, 200);
  assert.equal(vaultArchiveDetail.payload.reason, 'Sandbox retention close');
  const listedArchives = await call(env, '/api/app/vault/archives', {token: contributor.token});
  assert.equal(listedArchives.response.status, 200);
  assert.equal(listedArchives.payload.state, 'ready');
  const replayedArchive = await call(env, '/api/app/vault/document/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-archive-0001',
      document_id: document.payload.document_id,
      reason: 'Sandbox retention close'
    }
  });
  assert.equal(replayedArchive.response.status, 200);
  assert.equal(replayedArchive.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/document/archive', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-archive-0002',
      document_id: document.payload.document_id,
      reason: 'Second archive'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/archive', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/archive?archive_id=vault-arch-missing-archive-01', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/document/archive?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-archive-0004',
      document_id: document.payload.document_id,
      reason: 'Query archive'
    }
  })).response.status, 404);
  const restored = await call(env, '/api/app/vault/document/restore', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-restore-0001',
      document_id: document.payload.document_id,
      reason: 'Sandbox restore'
    }
  });
  assert.equal(restored.response.status, 201);
  assert.equal(restored.payload.state, 'RESTORED');
  assert.equal(restored.payload.file_uploaded, false);
  assert.equal(restored.payload.live_storage, false);
  assert.equal(restored.payload.self, true);
  assert.equal('authority_subject' in restored.payload, false);
  const restoredDetail = await call(
    env,
    `/api/app/vault/archive?archive_id=${restored.payload.archive_id}`,
    {token: contributor.token}
  );
  assert.equal(restoredDetail.response.status, 200);
  assert.equal(restoredDetail.payload.reason, 'Sandbox restore');
  const replayedRestore = await call(env, '/api/app/vault/document/restore', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-restore-0001',
      document_id: document.payload.document_id,
      reason: 'Sandbox restore'
    }
  });
  assert.equal(replayedRestore.response.status, 200);
  assert.equal(replayedRestore.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/document/restore', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-restore-0002',
      document_id: document.payload.document_id,
      reason: 'Second restore'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/document/restore?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-restore-0004',
      document_id: document.payload.document_id,
      reason: 'Query restore'
    }
  })).response.status, 404);
  const backup = await call(env, '/api/app/vault/backups', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-backup-0001',
      project_id: vault.payload.items[0].project_id,
      manifest_ref: 'sandbox-manifest-0001',
      object_count: 0
    }
  });
  assert.equal(backup.response.status, 201);
  assert.equal(backup.payload.verification_state, 'RECORDED');
  assert.equal(backup.payload.object_count, 0);
  assert.equal(backup.payload.file_uploaded, false);
  assert.equal(backup.payload.live_storage, false);
  assert.equal(backup.payload.self, true);
  assert.equal('content_hash' in backup.payload, false);
  const vaultBackupDetail = await call(
    env,
    `/api/app/vault/backup?backup_id=${backup.payload.backup_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultBackupDetail.response.status, 200);
  assert.equal(vaultBackupDetail.payload.manifest_ref, 'sandbox-manifest-0001');
  const listedBackups = await call(env, '/api/app/vault/backups', {token: contributor.token});
  assert.equal(listedBackups.response.status, 200);
  assert.equal(listedBackups.payload.state, 'ready');
  const replayedBackup = await call(env, '/api/app/vault/backups', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-backup-0001',
      project_id: vault.payload.items[0].project_id,
      manifest_ref: 'sandbox-manifest-0001',
      object_count: 0
    }
  });
  assert.equal(replayedBackup.response.status, 200);
  assert.equal(replayedBackup.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/backups', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-backup-0002',
      project_id: vault.payload.items[0].project_id,
      manifest_ref: 'short',
      object_count: 0
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/backup', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/backup?backup_id=vault-bak-missing-backup-0001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/backups?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-backup-0003',
      project_id: vault.payload.items[0].project_id,
      manifest_ref: 'sandbox-manifest-0002',
      object_count: 0
    }
  })).response.status, 404);
  const vaultVerified = await call(env, '/api/app/vault/backups/verify', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-verify-0001',
      backup_id: backup.payload.backup_id
    }
  });
  assert.equal(vaultVerified.response.status, 200);
  assert.equal(vaultVerified.payload.verification_state, 'VERIFIED');
  assert.equal(vaultVerified.payload.file_uploaded, false);
  assert.equal(vaultVerified.payload.live_storage, false);
  const vaultVerifiedDetail = await call(
    env,
    `/api/app/vault/backup?backup_id=${vaultVerified.payload.backup_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultVerifiedDetail.response.status, 200);
  assert.equal(vaultVerifiedDetail.payload.verification_state, 'VERIFIED');
  const replayedVerify = await call(env, '/api/app/vault/backups/verify', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-verify-0001',
      backup_id: backup.payload.backup_id
    }
  });
  assert.equal(replayedVerify.response.status, 200);
  assert.equal(replayedVerify.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/backups/verify', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-verify-0002',
      backup_id: backup.payload.backup_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/vault/backups/verify?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-verify-0003',
      backup_id: backup.payload.backup_id
    }
  })).response.status, 404);
  const vacantSearch = await call(
    env,
    `/api/app/vault/search?project_id=${vault.payload.items[0].project_id}&q=notes`,
    {token: contributor.token}
  );
  assert.equal(vacantSearch.response.status, 200);
  assert.equal(vacantSearch.payload.state, 'empty');
  const vaultIndexed = await call(env, '/api/app/vault/search/index', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-index-0001',
      document_id: document.payload.document_id
    }
  });
  assert.equal(vaultIndexed.response.status, 201);
  assert.equal(vaultIndexed.payload.title_norm, 'http notes');
  assert.equal(vaultIndexed.payload.file_uploaded, false);
  assert.equal(vaultIndexed.payload.live_storage, false);
  assert.equal('content_hash' in vaultIndexed.payload, false);
  const vaultSearchHit = await call(
    env,
    `/api/app/vault/search/hit?search_id=${vaultIndexed.payload.search_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultSearchHit.response.status, 200);
  assert.equal(vaultSearchHit.payload.title_norm, 'http notes');
  const foundSearch = await call(
    env,
    `/api/app/vault/search?project_id=${vault.payload.items[0].project_id}&q=notes`,
    {token: contributor.token}
  );
  assert.equal(foundSearch.response.status, 200);
  assert.equal(foundSearch.payload.state, 'ready');
  const replayedIndex = await call(env, '/api/app/vault/search/index', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-index-0001',
      document_id: document.payload.document_id
    }
  });
  assert.equal(replayedIndex.response.status, 200);
  assert.equal(replayedIndex.payload.idempotent, true);
  assert.equal((await call(env, `/api/app/vault/search?project_id=${vault.payload.items[0].project_id}` , {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/search/hit', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/search/hit?search_id=vault-search-missing-hit-0001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/search/index?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-index-0002',
      document_id: document.payload.document_id
    }
  })).response.status, 404);
  const vacantIp = await call(
    env,
    `/api/app/vault/ip?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(vacantIp.response.status, 200);
  assert.equal(vacantIp.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/vault/ip/records', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-ip-0003',
      document_id: document.payload.document_id,
      ip_type: 'NOT_A_TYPE',
      evidence_ref: 'sandbox-ip-ref-0001'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/ip/records', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-ip-0004',
      document_id: document.payload.document_id,
      ip_type: 'TECHNICAL_DOC',
      evidence_ref: 'short'
    }
  })).response.status, 400);
  const vaultIpCreated = await call(env, '/api/app/vault/ip/records', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-ip-0001',
      document_id: document.payload.document_id,
      ip_type: 'TECHNICAL_DOC',
      evidence_ref: 'sandbox-ip-ref-0001'
    }
  });
  assert.equal(vaultIpCreated.response.status, 201);
  assert.equal(vaultIpCreated.payload.status, 'RESTRICTED');
  assert.equal(vaultIpCreated.payload.evidence_ref, 'sandbox-ip-ref-0001');
  assert.equal(vaultIpCreated.payload.file_uploaded, false);
  assert.equal(vaultIpCreated.payload.live_storage, false);
  assert.equal(vaultIpCreated.payload.self, true);
  assert.equal('custodian_subject' in vaultIpCreated.payload, false);
  const vaultIpDetail = await call(
    env,
    `/api/app/vault/ip/record?record_id=${vaultIpCreated.payload.record_id}`,
    {token: contributor.token}
  );
  assert.equal(vaultIpDetail.response.status, 200);
  assert.equal(vaultIpDetail.payload.evidence_ref, 'sandbox-ip-ref-0001');
  const listedIp = await call(
    env,
    `/api/app/vault/ip?project_id=${vault.payload.items[0].project_id}`,
    {token: contributor.token}
  );
  assert.equal(listedIp.response.status, 200);
  assert.equal(listedIp.payload.state, 'ready');
  const replayedIp = await call(env, '/api/app/vault/ip/records', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-ip-0001',
      document_id: document.payload.document_id,
      ip_type: 'TECHNICAL_DOC',
      evidence_ref: 'sandbox-ip-ref-0001'
    }
  });
  assert.equal(replayedIp.response.status, 200);
  assert.equal(replayedIp.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/vault/ip', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/ip/record', {token: contributor.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vault/ip/record?record_id=vault-ip-missing-record-00001', {token: contributor.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vault/ip/records?foo=1', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vault-ip-0002',
      document_id: document.payload.document_id,
      ip_type: 'FIRMWARE',
      evidence_ref: 'sandbox-ip-ref-0002'
    }
  })).response.status, 404);
  const buyer = await readyMember(env, ownerToken, {handle: 'http-ctr-buyer', role: 'BUYER', prefix: 'http-ctr'});
  const vacantContractor = await call(env, '/api/app/contractor/applications', {token: buyer.token});
  assert.equal(vacantContractor.response.status, 200);
  assert.equal(vacantContractor.payload.state, 'empty');
  assert.equal(vacantContractor.payload.kyc_live, false);
  assert.equal(vacantContractor.payload.payments_enabled, false);
  assert.equal(vacantContractor.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal((await call(env, '/api/app/contractor/applications', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0002',
      display_name: 'HTTP Merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0003',
      display_name: 'HTTP Merchant',
      seller_type: 'MERCHANT'
    }
  })).response.status, 400);
  const contractorApplied = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0001',
      display_name: 'HTTP Merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(contractorApplied.response.status, 201);
  assert.equal(contractorApplied.payload.status, 'APPLIED');
  assert.equal(contractorApplied.payload.kyc_live, false);
  assert.equal(contractorApplied.payload.payments_enabled, false);
  assert.equal(contractorApplied.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(contractorApplied.payload.self, true);
  assert.equal('account_subject' in contractorApplied.payload, false);
  assert.equal(contractorApplied.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  const contractorDetail = await call(
    env,
    `/api/app/contractor/application?application_id=${contractorApplied.payload.application_id}`,
    {token: buyer.token}
  );
  assert.equal(contractorDetail.response.status, 200);
  assert.equal(contractorDetail.payload.display_name, 'HTTP Merchant');
  const listedContractor = await call(env, '/api/app/contractor/applications', {token: buyer.token});
  assert.equal(listedContractor.response.status, 200);
  assert.equal(listedContractor.payload.state, 'ready');
  const replayedContractor = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0001',
      display_name: 'HTTP Merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(replayedContractor.response.status, 200);
  assert.equal(replayedContractor.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0004',
      display_name: 'Second Merchant',
      seller_type: 'ARTIST',
      catholic_attestation: true
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/contractor/application?application_id=${contractorApplied.payload.application_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/application', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/application?application_id=ctr-app-missing-application-0001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/applications?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-0005',
      display_name: 'Query Merchant',
      seller_type: 'ARTIST',
      catholic_attestation: true
    }
  })).response.status, 404);
  const makerContractor = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-contractor-maker-0001',
      display_name: 'HTTP Artist',
      seller_type: 'ARTIST',
      catholic_attestation: true
    }
  });
  assert.equal(makerContractor.response.status, 201);
  assert.equal(makerContractor.payload.seller_type, 'ARTIST');
  const vacantStorefronts = await call(env, '/api/app/contractor/storefronts', {token: buyer.token});
  assert.equal(vacantStorefronts.response.status, 200);
  assert.equal(vacantStorefronts.payload.state, 'empty');
  assert.equal(vacantStorefronts.payload.published, false);
  assert.equal(vacantStorefronts.payload.kyc_live, false);
  assert.equal(vacantStorefronts.payload.payments_enabled, false);
  assert.equal(vacantStorefronts.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal((await call(env, '/api/app/contractor/storefronts', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0002',
      application_id: contractorApplied.payload.application_id,
      display_name: 'HTTP Shop',
      slug: 'http-shop',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0003',
      application_id: contractorApplied.payload.application_id,
      display_name: 'HTTP Shop',
      slug: 'Bad Slug'
    }
  })).response.status, 400);
  const contractorStorefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0001',
      application_id: contractorApplied.payload.application_id,
      display_name: 'HTTP Shop',
      slug: 'http-shop'
    }
  });
  assert.equal(contractorStorefront.response.status, 201);
  assert.equal(contractorStorefront.payload.status, 'DRAFT');
  assert.equal(contractorStorefront.payload.published, false);
  assert.equal(contractorStorefront.payload.kyc_live, false);
  assert.equal(contractorStorefront.payload.payments_enabled, false);
  assert.equal(contractorStorefront.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(contractorStorefront.payload.self, true);
  assert.equal('account_subject' in contractorStorefront.payload, false);
  assert.equal(contractorStorefront.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  const storefrontDetail = await call(
    env,
    `/api/app/contractor/storefront?storefront_id=${contractorStorefront.payload.storefront_id}`,
    {token: buyer.token}
  );
  assert.equal(storefrontDetail.response.status, 200);
  assert.equal(storefrontDetail.payload.slug, 'http-shop');
  const listedStorefronts = await call(env, '/api/app/contractor/storefronts', {token: buyer.token});
  assert.equal(listedStorefronts.response.status, 200);
  assert.equal(listedStorefronts.payload.state, 'ready');
  const replayedStorefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0001',
      application_id: contractorApplied.payload.application_id,
      display_name: 'HTTP Shop',
      slug: 'http-shop'
    }
  });
  assert.equal(replayedStorefront.response.status, 200);
  assert.equal(replayedStorefront.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0004',
      application_id: contractorApplied.payload.application_id,
      display_name: 'Second Shop',
      slug: 'second-shop'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/contractor/storefront?storefront_id=${contractorStorefront.payload.storefront_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/storefront', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/storefront?storefront_id=ctr-sft-missing-storefront-00001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/storefronts?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-sft-0005',
      application_id: contractorApplied.payload.application_id,
      display_name: 'Query Shop',
      slug: 'query-shop'
    }
  })).response.status, 404);
  const vacantListings = await call(env, '/api/app/contractor/listings', {token: buyer.token});
  assert.equal(vacantListings.response.status, 200);
  assert.equal(vacantListings.payload.state, 'empty');
  assert.equal(vacantListings.payload.photo_uploaded, false);
  assert.equal(vacantListings.payload.price_set, false);
  assert.equal(vacantListings.payload.kyc_live, false);
  assert.equal(vacantListings.payload.payments_enabled, false);
  assert.equal(vacantListings.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal((await call(env, '/api/app/contractor/listings', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0002',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A described Catholic product without a photograph or a price.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0003',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A described Catholic product without a photograph or a price.',
      price: 12
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0004',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A described Catholic product without a photograph or a price.',
      photo: 'photo.jpg'
    }
  })).response.status, 400);
  const contractorListing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0001',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A described Catholic product without a photograph or a price.'
    }
  });
  assert.equal(contractorListing.response.status, 201);
  assert.equal(contractorListing.payload.status, 'DRAFT');
  assert.equal(contractorListing.payload.photo_uploaded, false);
  assert.equal(contractorListing.payload.price_set, false);
  assert.equal(contractorListing.payload.file_uploaded, false);
  assert.equal(contractorListing.payload.kyc_live, false);
  assert.equal(contractorListing.payload.payments_enabled, false);
  assert.equal(contractorListing.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(contractorListing.payload.self, true);
  assert.equal('price' in contractorListing.payload, false);
  assert.equal('object_key' in contractorListing.payload, false);
  assert.equal(contractorListing.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  const listingDetail = await call(
    env,
    `/api/app/contractor/listing?listing_id=${contractorListing.payload.listing_id}`,
    {token: buyer.token}
  );
  assert.equal(listingDetail.response.status, 200);
  assert.equal(listingDetail.payload.title, 'HTTP cross');
  const listedListings = await call(env, '/api/app/contractor/listings', {token: buyer.token});
  assert.equal(listedListings.response.status, 200);
  assert.equal(listedListings.payload.state, 'ready');
  const replayedListing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0001',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A described Catholic product without a photograph or a price.'
    }
  });
  assert.equal(replayedListing.response.status, 200);
  assert.equal(replayedListing.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0005',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'HTTP cross',
      body: 'A second description of the same title.'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/contractor/listing?listing_id=${contractorListing.payload.listing_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/listing', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/listing?listing_id=ctr-lst-missing-listing-00000001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/listings?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-lst-0006',
      storefront_id: contractorStorefront.payload.storefront_id,
      title: 'Query cross',
      body: 'A described Catholic product without a photograph or a price.'
    }
  })).response.status, 404);
  const vacantCustomizations = await call(env, '/api/app/contractor/customizations', {token: buyer.token});
  assert.equal(vacantCustomizations.response.status, 200);
  assert.equal(vacantCustomizations.payload.state, 'empty');
  assert.equal(vacantCustomizations.payload.photo_uploaded, false);
  assert.equal(vacantCustomizations.payload.price_set, false);
  assert.equal(vacantCustomizations.payload.kyc_live, false);
  assert.equal(vacantCustomizations.payload.payments_enabled, false);
  assert.equal(vacantCustomizations.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal((await call(env, '/api/app/contractor/customizations', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0002',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0003',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      price: 12
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0004',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      photo: 'photo.jpg'
    }
  })).response.status, 400);
  const contractorCustomization = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0001',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      lead_time_days: 14
    }
  });
  assert.equal(contractorCustomization.response.status, 201);
  assert.equal(contractorCustomization.payload.status, 'DRAFT');
  assert.equal(contractorCustomization.payload.lead_time_days, 14);
  assert.equal(contractorCustomization.payload.photo_uploaded, false);
  assert.equal(contractorCustomization.payload.price_set, false);
  assert.equal(contractorCustomization.payload.file_uploaded, false);
  assert.equal(contractorCustomization.payload.kyc_live, false);
  assert.equal(contractorCustomization.payload.payments_enabled, false);
  assert.equal(contractorCustomization.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(contractorCustomization.payload.self, true);
  assert.equal('price' in contractorCustomization.payload, false);
  assert.equal('object_key' in contractorCustomization.payload, false);
  assert.equal(contractorCustomization.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  const customizationDetail = await call(
    env,
    `/api/app/contractor/customization?customization_id=${contractorCustomization.payload.customization_id}`,
    {token: buyer.token}
  );
  assert.equal(customizationDetail.response.status, 200);
  assert.equal(customizationDetail.payload.summary, 'Hand-lettered names on a Catholic wooden cross.');
  const listedCustomizations = await call(env, '/api/app/contractor/customizations', {token: buyer.token});
  assert.equal(listedCustomizations.response.status, 200);
  assert.equal(listedCustomizations.payload.state, 'ready');
  const replayedCustomization = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0001',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      lead_time_days: 14
    }
  });
  assert.equal(replayedCustomization.response.status, 200);
  assert.equal(replayedCustomization.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0005',
      listing_id: contractorListing.payload.listing_id,
      summary: 'A second customization on the same listing.'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/contractor/customization?customization_id=${contractorCustomization.payload.customization_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/customization', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/customization?customization_id=ctr-cst-missing-customization-0001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/customizations?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-cst-0006',
      listing_id: contractorListing.payload.listing_id,
      summary: 'Query customization without a photograph or a price.'
    }
  })).response.status, 404);
  const vacantAvailability = await call(env, '/api/app/contractor/availabilities', {token: buyer.token});
  assert.equal(vacantAvailability.response.status, 200);
  assert.equal(vacantAvailability.payload.state, 'empty');
  assert.equal(vacantAvailability.payload.photo_uploaded, false);
  assert.equal(vacantAvailability.payload.price_set, false);
  assert.equal(vacantAvailability.payload.kyc_live, false);
  assert.equal(vacantAvailability.payload.payments_enabled, false);
  assert.equal(vacantAvailability.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal((await call(env, '/api/app/contractor/availabilities', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0002',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'AVAILABLE',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0003',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'AVAILABLE',
      price: 12
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0004',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'AVAILABLE',
      stock: 4
    }
  })).response.status, 400);
  const contractorAvailability = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0001',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'MADE_TO_ORDER',
      note: 'Hand-finished after the request is recorded.'
    }
  });
  assert.equal(contractorAvailability.response.status, 201);
  assert.equal(contractorAvailability.payload.status, 'DRAFT');
  assert.equal(contractorAvailability.payload.availability_status, 'MADE_TO_ORDER');
  assert.equal(contractorAvailability.payload.photo_uploaded, false);
  assert.equal(contractorAvailability.payload.price_set, false);
  assert.equal(contractorAvailability.payload.kyc_live, false);
  assert.equal(contractorAvailability.payload.payments_enabled, false);
  assert.equal(contractorAvailability.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(contractorAvailability.payload.self, true);
  assert.equal('price' in contractorAvailability.payload, false);
  assert.equal(contractorAvailability.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  const availabilityDetail = await call(
    env,
    `/api/app/contractor/availability?availability_id=${contractorAvailability.payload.availability_id}`,
    {token: buyer.token}
  );
  assert.equal(availabilityDetail.response.status, 200);
  assert.equal(availabilityDetail.payload.availability_status, 'MADE_TO_ORDER');
  const listedAvailability = await call(env, '/api/app/contractor/availabilities', {token: buyer.token});
  assert.equal(listedAvailability.response.status, 200);
  assert.equal(listedAvailability.payload.state, 'ready');
  const replayedAvailability = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0001',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'MADE_TO_ORDER',
      note: 'Hand-finished after the request is recorded.'
    }
  });
  assert.equal(replayedAvailability.response.status, 200);
  assert.equal(replayedAvailability.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0005',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'AVAILABLE'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/contractor/availability?availability_id=${contractorAvailability.payload.availability_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/availability', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/availability?availability_id=ctr-avl-missing-availability-00001', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/availabilities?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-contractor-avl-0006',
      listing_id: contractorListing.payload.listing_id,
      availability_status: 'UNAVAILABLE'
    }
  })).response.status, 404);
  const makerStorefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-contractor-art-sft-01',
      application_id: makerContractor.payload.application_id,
      display_name: 'HTTP Artist Studio',
      slug: 'http-artist-studio'
    }
  });
  assert.equal(makerStorefront.response.status, 201);
  const makerListing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: maker.token,
    body: {
      request_id: 'http-contractor-art-lst-01',
      storefront_id: makerStorefront.payload.storefront_id,
      title: 'HTTP prayer card',
      body: 'A described Catholic artist product without a photograph or a price.'
    }
  });
  assert.equal(makerListing.response.status, 201);
  const catalog = await call(env, '/api/app/contractor/catalog', {token: buyer.token});
  assert.equal(catalog.response.status, 200);
  assert.equal(catalog.payload.state, 'ready');
  assert.equal(catalog.payload.items.length >= 2, true);
  assert.equal(catalog.payload.photo_uploaded, false);
  assert.equal(catalog.payload.price_set, false);
  assert.equal(catalog.payload.kyc_live, false);
  assert.equal(catalog.payload.payments_enabled, false);
  assert.equal(catalog.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(catalog.payload.buyer_protections, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal('account_subject' in catalog.payload.items[0], false);
  assert.equal('account_subject' in catalog.payload.items[0].seller, false);
  assert.equal((await call(env, '/api/app/contractor/catalog', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/catalog?storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  const catalogItem = await call(
    env,
    `/api/app/contractor/catalog/item?listing_id=${makerListing.payload.listing_id}`,
    {token: buyer.token}
  );
  assert.equal(catalogItem.response.status, 200);
  assert.equal(catalogItem.payload.seller.display_name, 'HTTP Artist Studio');
  assert.equal(catalogItem.payload.seller.seller_type, 'ARTIST');
  assert.equal(catalogItem.payload.photo_uploaded, false);
  assert.equal(catalogItem.payload.price_set, false);
  assert.equal('price' in catalogItem.payload, false);
  const seller = await call(
    env,
    `/api/app/contractor/seller?storefront_id=${makerStorefront.payload.storefront_id}`,
    {token: buyer.token}
  );
  assert.equal(seller.response.status, 200);
  assert.equal(seller.payload.display_name, 'HTTP Artist Studio');
  assert.equal(seller.payload.seller_type, 'ARTIST');
  assert.equal('account_subject' in seller.payload, false);
  assert.equal(seller.payload.buyer_protections, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  const artists = await call(env, '/api/app/contractor/artists?q=Artist%20Studio', {token: buyer.token});
  assert.equal(artists.response.status, 200);
  assert.equal(artists.payload.state, 'ready');
  assert.equal(artists.payload.items[0].storefront_id, makerStorefront.payload.storefront_id);
  assert.equal(artists.payload.items[0].seller_type, 'ARTIST');
  assert.equal(artists.payload.photo_uploaded, false);
  assert.equal(artists.payload.price_set, false);
  const noArtists = await call(env, '/api/app/contractor/artists?q=NoSuchArtistName', {token: buyer.token});
  assert.equal(noArtists.response.status, 200);
  assert.equal(noArtists.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/contractor/artists', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/artists?q=Artist&storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/contractor/catalog/item?listing_id=${makerListing.payload.listing_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/catalog/item', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/catalog/item?listing_id=ctr-lst-missing-listing-00000002', {token: buyer.token})).response.status, 404);
  const community = await call(env, '/api/app/contractor/community-merchandise', {token: buyer.token});
  assert.equal(community.response.status, 200);
  assert.equal(community.payload.religious_community_attested, false);
  assert.equal(community.payload.metadata_only, true);
  assert.equal(community.payload.photo_uploaded, false);
  assert.equal(community.payload.price_set, false);
  assert.equal(community.payload.payments_enabled, false);
  assert.equal(community.payload.items.some((item) => item.listing_id === contractorListing.payload.listing_id), true);
  assert.equal(community.payload.items.some((item) => item.listing_id === makerListing.payload.listing_id), false);
  assert.equal(community.payload.items.every((item) => item.seller.seller_type === 'MERCHANT'), true);
  assert.equal((await call(env, '/api/app/contractor/community-merchandise?storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  const communityItem = await call(
    env,
    `/api/app/contractor/community-merchandise/item?listing_id=${contractorListing.payload.listing_id}`,
    {token: buyer.token}
  );
  assert.equal(communityItem.response.status, 200);
  assert.equal(communityItem.payload.religious_community_attested, false);
  assert.equal((await call(
    env,
    `/api/app/contractor/community-merchandise/item?listing_id=${makerListing.payload.listing_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/contractor/seller', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/contractor/seller?storefront_id=ctr-sft-missing-storefront-00002', {token: buyer.token})).response.status, 404);
  const protections = await call(env, '/api/app/contractor/protections', {token: buyer.token});
  assert.equal(protections.response.status, 200);
  assert.equal(protections.payload.buyer_protections, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(protections.payload.customer_service, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(protections.payload.counsel_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal(protections.payload.kyc_live, false);
  assert.equal(protections.payload.payments_enabled, false);
  assert.equal(protections.payload.live, false);
  assert.equal(protections.payload.hebrew_invented, false);
  assert.equal((await call(env, '/api/app/contractor/protections', {token: contributor.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/contractor/protections?storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  const vacantChecks = await call(env, '/api/app/verified/checks', {token: buyer.token});
  assert.equal(vacantChecks.response.status, 200);
  assert.equal(vacantChecks.payload.state, 'empty');
  const unknownCheck = await call(env, '/api/app/verified/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-check-00000001',
      submitted_code: 'NYAHS-VCC-UNKNOWN1'
    }
  });
  assert.equal(unknownCheck.response.status, 201);
  assert.equal(unknownCheck.payload.result, 'UNKNOWN');
  assert.equal(unknownCheck.payload.self, true);
  assert.equal('content_hash' in unknownCheck.payload, false);
  assert.equal('checker_subject' in unknownCheck.payload, false);
  const checkDetail = await call(
    env,
    `/api/app/verified/check?check_id=${unknownCheck.payload.check_id}`,
    {token: buyer.token}
  );
  assert.equal(checkDetail.response.status, 200);
  assert.equal(checkDetail.payload.result, 'UNKNOWN');
  const listedChecks = await call(env, '/api/app/verified/checks', {token: buyer.token});
  assert.equal(listedChecks.response.status, 200);
  assert.equal(listedChecks.payload.state, 'ready');
  const replayedCheck = await call(env, '/api/app/verified/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-check-00000001',
      submitted_code: 'NYAHS-VCC-UNKNOWN1'
    }
  });
  assert.equal(replayedCheck.response.status, 200);
  assert.equal(replayedCheck.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/verified/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-check-00000002',
      submitted_code: 'NYAHS-VCC-UNKNOWN1',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/verified/check?check_id=${unknownCheck.payload.check_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/verified/check', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/verified/check?check_id=vcc-chk-missing-check-00000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/verified/checks?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-check-00000003',
      submitted_code: 'NYAHS-VCC-UNKNOWN1'
    }
  })).response.status, 404);
  const contributorCheck = await call(env, '/api/app/verified/checks', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-vcc-check-00000004',
      submitted_code: 'NYAHS-VCC-UNKNOWN1'
    }
  });
  assert.equal(contributorCheck.response.status, 201);
  const vacantReviews = await call(env, '/api/app/verified/reviews', {token: buyer.token});
  assert.equal(vacantReviews.response.status, 200);
  assert.equal(vacantReviews.payload.state, 'empty');
  const review = await call(env, '/api/app/verified/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-review-0000001',
      check_id: unknownCheck.payload.check_id,
      suspicion_class: 'IMPERSONATION',
      note: 'Suspected spoofed diocese message with no authentic code'
    }
  });
  assert.equal(review.response.status, 201);
  assert.equal(review.payload.status, 'OPEN');
  assert.equal(review.payload.self, true);
  assert.equal('reviewer_subject' in review.payload, false);
  assert.equal('content_hash' in review.payload, false);
  const reviewDetail = await call(
    env,
    `/api/app/verified/review?review_id=${review.payload.review_id}`,
    {token: buyer.token}
  );
  assert.equal(reviewDetail.response.status, 200);
  assert.equal(reviewDetail.payload.check_id, unknownCheck.payload.check_id);
  const replayedReview = await call(env, '/api/app/verified/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-review-0000001',
      check_id: unknownCheck.payload.check_id,
      suspicion_class: 'IMPERSONATION',
      note: 'Suspected spoofed diocese message with no authentic code'
    }
  });
  assert.equal(replayedReview.response.status, 200);
  assert.equal(replayedReview.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/verified/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-review-0000002',
      check_id: unknownCheck.payload.check_id,
      suspicion_class: 'IMPERSONATION',
      note: 'Suspected spoofed diocese message with no authentic code',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/verified/review', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/verified/review?review_id=vcc-rev-missing-review-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/verified/reviews?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-review-0000003',
      check_id: unknownCheck.payload.check_id,
      suspicion_class: 'UNCLEAR',
      note: 'Suspected spoofed diocese message with no authentic code'
    }
  })).response.status, 404);
  const vacantAnnouncements = await call(env, '/api/app/verified/announcements', {token: buyer.token});
  assert.equal(vacantAnnouncements.response.status, 200);
  assert.equal(vacantAnnouncements.payload.state, 'empty');
  assert.equal(vacantAnnouncements.payload.can_register, false);
  const ownerAnnouncements = await call(env, '/api/app/verified/announcements', {token: ownerToken});
  assert.equal(ownerAnnouncements.payload.can_register, true);
  assert.equal((await call(env, '/api/app/verified/announcements', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vcc-reg-00000001',
      public_code: 'NYAHS-VCC-HTTP-F01',
      title: 'Sandbox Holy Week notice',
      body_text: 'Official sandbox Holy Week schedule.',
      channel_label: 'Sandbox bulletin'
    }
  })).response.status, 403);
  const registered = await call(env, '/api/app/verified/announcements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vcc-reg-00000002',
      public_code: 'NYAHS-VCC-HTTP-F01',
      title: 'Sandbox Holy Week notice',
      body_text: 'Official sandbox Holy Week schedule.',
      channel_label: 'Sandbox bulletin'
    }
  });
  assert.equal(registered.response.status, 201);
  assert.equal(registered.payload.status, 'ACTIVE');
  assert.equal(registered.payload.self, true);
  assert.equal('issuer_subject' in registered.payload, false);
  assert.equal('body_hash' in registered.payload, false);
  assert.equal('content_hash' in registered.payload, false);
  const announcementDetail = await call(
    env,
    `/api/app/verified/announcement?announcement_id=${registered.payload.announcement_id}`,
    {token: buyer.token}
  );
  assert.equal(announcementDetail.response.status, 200);
  assert.equal(announcementDetail.payload.public_code, 'NYAHS-VCC-HTTP-F01');
  const listedAnnouncements = await call(env, '/api/app/verified/announcements', {token: buyer.token});
  assert.equal(listedAnnouncements.payload.state, 'ready');
  const replayedRegister = await call(env, '/api/app/verified/announcements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vcc-reg-00000002',
      public_code: 'NYAHS-VCC-HTTP-F01',
      title: 'Sandbox Holy Week notice',
      body_text: 'Official sandbox Holy Week schedule.',
      channel_label: 'Sandbox bulletin'
    }
  });
  assert.equal(replayedRegister.response.status, 200);
  assert.equal(replayedRegister.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/verified/announcements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vcc-reg-00000003',
      public_code: 'NYAHS-VCC-HTTP-F01',
      title: 'Duplicate public code',
      body_text: 'Same public code as an ACTIVE announcement.',
      channel_label: 'Sandbox bulletin'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/verified/announcements', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vcc-reg-00000004',
      public_code: 'NYAHS-VCC-HTTP-F02',
      title: 'Hebrew storefront refused',
      body_text: 'Hebrew storefront is unavailable.',
      channel_label: 'Sandbox bulletin',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/verified/announcement?announcement_id=${registered.payload.announcement_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/verified/announcement', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/verified/announcement?announcement_id=vcc-ann-missing-announce-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/verified/announcements?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vcc-reg-00000005',
      public_code: 'NYAHS-VCC-HTTP-F03',
      title: 'Extra query refused',
      body_text: 'Extra query on the register POST is 404.',
      channel_label: 'Sandbox bulletin'
    }
  })).response.status, 404);
  const vacantParishes = await call(env, '/api/app/accessibility/parishes', {token: buyer.token});
  assert.equal(vacantParishes.response.status, 200);
  assert.equal(vacantParishes.payload.state, 'empty');
  const vacantCaptions = await call(env, '/api/app/accessibility/captions', {token: buyer.token});
  assert.equal(vacantCaptions.response.status, 200);
  assert.equal(vacantCaptions.payload.state, 'empty');
  const vacantFacts = await call(env, '/api/app/accessibility/parish?parish_public_id=parish-demo-0001', {token: buyer.token});
  assert.equal(vacantFacts.response.status, 200);
  assert.equal(vacantFacts.payload.state, 'empty');
  assert.equal(vacantFacts.payload.can_publish, false);
  assert.equal(vacantFacts.payload.availability_promised, false);
  const ownerFacts = await call(env, '/api/app/accessibility/parish?parish_public_id=parish-demo-0001', {token: ownerToken});
  assert.equal(ownerFacts.payload.can_publish, true);
  assert.equal((await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-fact-00000001',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'ENTRANCE',
      fact_summary: 'Buyers cannot publish facts.',
      verified_on_date: '2026-11-01'
    }
  })).response.status, 403);
  const fact = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000002',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'ENTRANCE',
      fact_summary: 'Step-free entrance on Elm Street.',
      limitations_note: 'Temporary construction may narrow the ramp.',
      verified_on_date: '2026-11-01'
    }
  });
  assert.equal(fact.response.status, 201);
  assert.equal(fact.payload.status, 'PUBLISHED');
  assert.equal(fact.payload.self, true);
  assert.equal(fact.payload.file_uploaded, false);
  assert.equal(fact.payload.availability_promised, false);
  assert.equal('content_hash' in fact.payload, false);
  const factDetail = await call(
    env,
    `/api/app/accessibility/fact?fact_id=${fact.payload.fact_id}`,
    {token: buyer.token}
  );
  assert.equal(factDetail.response.status, 200);
  assert.equal(factDetail.payload.feature_category, 'ENTRANCE');
  const listedFacts = await call(env, '/api/app/accessibility/parish?parish_public_id=parish-demo-0001', {token: buyer.token});
  assert.equal(listedFacts.payload.state, 'ready');
  const replayedFact = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000002',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'ENTRANCE',
      fact_summary: 'Step-free entrance on Elm Street.',
      limitations_note: 'Temporary construction may narrow the ramp.',
      verified_on_date: '2026-11-01'
    }
  });
  assert.equal(replayedFact.response.status, 200);
  assert.equal(replayedFact.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000003',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'ENTRANCE',
      fact_summary: 'Step-free entrance on Elm Street.',
      verified_on_date: '2026-11-02'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000004',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'PARKING',
      fact_summary: 'Photo upload is refused.',
      verified_on_date: '2026-11-01',
      photo: 'ramp.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000005',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'PARKING',
      fact_summary: 'Hebrew storefront is refused.',
      verified_on_date: '2026-11-01',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/accessibility/fact?fact_id=${fact.payload.fact_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/accessibility/parish', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/fact', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/fact?fact_id=acc-fact-missing-fact-00000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/accessibility/facts?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-fact-00000006',
      parish_public_id: 'parish-demo-0001',
      feature_category: 'SEATING',
      fact_summary: 'Extra query refused.',
      verified_on_date: '2026-11-01'
    }
  })).response.status, 404);
  const media = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-media-0000001',
      media_public_id: 'media-homily-0001',
      title: 'Sunday homily with captions',
      language_tag: 'en',
      caption_status: 'PUBLISHED',
      transcript_status: 'PUBLISHED',
      media_ref: 'media/parish/homily-2026-11-02.vtt'
    }
  });
  assert.equal(media.response.status, 201);
  assert.equal(media.payload.file_uploaded, false);
  assert.equal(media.payload.live_storage, false);
  assert.equal('content_hash' in media.payload, false);
  const mediaDetail = await call(
    env,
    '/api/app/accessibility/media?media_public_id=media-homily-0001',
    {token: buyer.token}
  );
  assert.equal(mediaDetail.response.status, 200);
  assert.equal(mediaDetail.payload.media_ref, 'media/parish/homily-2026-11-02.vtt');
  const replayedMedia = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-media-0000001',
      media_public_id: 'media-homily-0001',
      title: 'Sunday homily with captions',
      language_tag: 'en',
      caption_status: 'PUBLISHED',
      transcript_status: 'PUBLISHED',
      media_ref: 'media/parish/homily-2026-11-02.vtt'
    }
  });
  assert.equal(replayedMedia.response.status, 200);
  assert.equal(replayedMedia.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-media-0000002',
      media_public_id: 'media-homily-0002',
      title: 'Buyers cannot publish media',
      language_tag: 'en',
      caption_status: 'PUBLISHED',
      transcript_status: 'NONE',
      media_ref: 'media/parish/homily-buyer.vtt'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-media-0000003',
      media_public_id: 'media-homily-0001',
      title: 'Duplicate media public id',
      language_tag: 'en',
      caption_status: 'PUBLISHED',
      transcript_status: 'NONE',
      media_ref: 'media/parish/homily-duplicate.vtt'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-media-0000004',
      media_public_id: 'media-homily-0003',
      title: 'Photo upload is refused',
      language_tag: 'en',
      caption_status: 'PUBLISHED',
      transcript_status: 'NONE',
      media_ref: 'media/parish/homily-photo.vtt',
      file: 'caption.vtt'
    }
  })).response.status, 400);
  assert.equal((await call(
    env,
    '/api/app/accessibility/media?media_public_id=media-homily-0001&storefront_key=HEBREW_JEWISH',
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/accessibility/media', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/media?media_public_id=media-missing-0001', {token: buyer.token})).response.status, 404);
  const vacantRequests = await call(env, '/api/app/accessibility/requests', {token: buyer.token});
  assert.equal(vacantRequests.response.status, 200);
  assert.equal(vacantRequests.payload.state, 'empty');
  const accommodation = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-00000001',
      parish_public_id: 'parish-demo-0001',
      need_summary: 'Need a reserved aisle seat near the ramp.',
      preferred_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(accommodation.response.status, 201);
  assert.equal(accommodation.payload.status, 'SUBMITTED');
  assert.equal(accommodation.payload.preferred_contact, 'IN_APP');
  assert.equal(accommodation.payload.availability_promised, false);
  assert.equal(accommodation.payload.self, true);
  assert.equal('requester_subject' in accommodation.payload, false);
  const requestDetail = await call(
    env,
    `/api/app/accessibility/request?accommodation_id=${accommodation.payload.accommodation_id}`,
    {token: buyer.token}
  );
  assert.equal(requestDetail.response.status, 200);
  assert.equal(requestDetail.payload.need_summary, 'Need a reserved aisle seat near the ramp.');
  const listedRequests = await call(env, '/api/app/accessibility/requests', {token: buyer.token});
  assert.equal(listedRequests.payload.state, 'ready');
  const replayedRequest = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-00000001',
      parish_public_id: 'parish-demo-0001',
      need_summary: 'Need a reserved aisle seat near the ramp.',
      preferred_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(replayedRequest.response.status, 200);
  assert.equal(replayedRequest.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-00000002',
      parish_public_id: 'parish-demo-0001',
      need_summary: 'Live email is off.',
      preferred_contact: 'EMAIL',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-00000003',
      parish_public_id: 'parish-demo-0001',
      need_summary: 'Hebrew storefront is refused.',
      preferred_contact: 'IN_APP',
      consent_version: 'sandbox-v1',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/accessibility/request', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/accessibility/request?accommodation_id=acc-req-missing-request-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/accessibility/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-00000004',
      parish_public_id: 'parish-demo-0001',
      need_summary: 'Extra query refused.',
      preferred_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 404);
  const parishes = await call(env, '/api/app/accessibility/parishes', {token: buyer.token});
  assert.equal(parishes.response.status, 200);
  assert.equal(parishes.payload.state, 'ready');
  assert.equal(parishes.payload.items.some((item) => item.parish_public_id === 'parish-demo-0001'), true);
  assert.equal((await call(env, '/api/app/accessibility/parishes?storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  const captions = await call(env, '/api/app/accessibility/captions', {token: buyer.token});
  assert.equal(captions.response.status, 200);
  assert.equal(captions.payload.state, 'ready');
  assert.equal(captions.payload.items.some((item) => item.media_public_id === 'media-homily-0001'), true);
  assert.equal((await call(env, '/api/app/accessibility/captions?storefront_key=HEBREW_JEWISH', {token: buyer.token})).response.status, 403);
  const vacantReports = await call(env, '/api/app/safeguarding/reports', {token: buyer.token});
  assert.equal(vacantReports.response.status, 200);
  assert.equal(vacantReports.payload.state, 'empty');
  assert.equal(vacantReports.payload.emergency_response, false);
  assert.equal(vacantReports.payload.ai_triage, false);
  assert.equal(vacantReports.payload.emergency_notice, 'If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.');
  const report = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000001',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      concern_summary: 'Request for reporting guidance about a historical concern.',
      safe_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(report.response.status, 201);
  assert.equal(report.payload.status, 'RECEIVED');
  assert.equal(report.payload.self, true);
  assert.equal(report.payload.emergency_response, false);
  assert.equal('status_token' in report.payload, false);
  assert.equal('reporter_subject' in report.payload, false);
  const reportDetail = await call(
    env,
    `/api/app/safeguarding/report?report_id=${report.payload.report_id}`,
    {token: buyer.token}
  );
  assert.equal(reportDetail.response.status, 200);
  assert.equal(reportDetail.payload.concern_summary, 'Request for reporting guidance about a historical concern.');
  const listedReports = await call(env, '/api/app/safeguarding/reports', {token: buyer.token});
  assert.equal(listedReports.payload.state, 'ready');
  const replayedReport = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000001',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      concern_summary: 'Request for reporting guidance about a historical concern.',
      safe_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(replayedReport.response.status, 200);
  assert.equal(replayedReport.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000002',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      anonymous: true,
      concern_summary: 'Anonymous intake stays off the member route.',
      safe_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000003',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      concern_summary: 'Live email is off.',
      safe_contact: 'EMAIL',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000004',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      concern_summary: 'Hebrew storefront is refused.',
      safe_contact: 'IN_APP',
      consent_version: 'sandbox-v1',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/safeguarding/report?report_id=${report.payload.report_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/safeguarding/report', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/safeguarding/report?report_id=safe-rep-missing-report-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/safeguarding/reports?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-rep-0000005',
      jurisdiction_code: 'US-NY',
      concern_category: 'OTHER',
      immediate_danger_indicated: false,
      concern_summary: 'Extra query refused.',
      safe_contact: 'IN_APP',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 404);
  const vacantResources = await call(env, '/api/app/safeguarding/resources', {token: buyer.token});
  assert.equal(vacantResources.response.status, 200);
  assert.equal(vacantResources.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-res-0000001',
      public_slug: 'ny-http-reporting',
      title: 'New York reporting overview',
      audience: 'PUBLIC',
      jurisdiction_code: 'US-NY',
      summary: 'Published overview of civil reporting contacts for New York.',
      resource_url: 'https://example.test/safeguarding/ny'
    }
  })).response.status, 403);
  const resource = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-res-0000002',
      public_slug: 'ny-http-reporting',
      title: 'New York reporting overview',
      audience: 'PUBLIC',
      jurisdiction_code: 'US-NY',
      summary: 'Published overview of civil reporting contacts for New York.',
      resource_url: 'https://example.test/safeguarding/ny'
    }
  });
  assert.equal(resource.response.status, 201);
  assert.equal(resource.payload.legal_copy, 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.');
  assert.equal('content_hash' in resource.payload, false);
  const resourceDetail = await call(
    env,
    `/api/app/safeguarding/resource?resource_id=${resource.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(resourceDetail.response.status, 200);
  assert.equal(resourceDetail.payload.public_slug, 'ny-http-reporting');
  const listedResources = await call(env, '/api/app/safeguarding/resources?jurisdiction_code=US-NY', {token: buyer.token});
  assert.equal(listedResources.payload.state, 'ready');
  const replayedResource = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-res-0000002',
      public_slug: 'ny-http-reporting',
      title: 'New York reporting overview',
      audience: 'PUBLIC',
      jurisdiction_code: 'US-NY',
      summary: 'Published overview of civil reporting contacts for New York.',
      resource_url: 'https://example.test/safeguarding/ny'
    }
  });
  assert.equal(replayedResource.response.status, 200);
  assert.equal(replayedResource.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-res-0000003',
      public_slug: 'ny-http-reporting',
      title: 'Duplicate slug',
      audience: 'PUBLIC',
      jurisdiction_code: 'US-NY',
      summary: 'Duplicate public slug is refused.',
      resource_url: 'https://example.test/safeguarding/ny-dup'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/safeguarding/resource?resource_id=${resource.payload.resource_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/safeguarding/resource', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/safeguarding/resource?resource_id=safe-res-missing-resource-0002', {token: buyer.token})).response.status, 404);
  const vacantReferrals = await call(env, '/api/app/safeguarding/referrals', {token: buyer.token});
  assert.equal(vacantReferrals.response.status, 200);
  assert.equal(vacantReferrals.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/safeguarding/referrals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-safe-ref-0000001',
      report_id: report.payload.report_id,
      partner_label: 'Independent intake partner',
      referral_note: 'Human-selected referral for civil reporting guidance.'
    }
  })).response.status, 403);
  const referral = await call(env, '/api/app/safeguarding/referrals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-ref-0000002',
      report_id: report.payload.report_id,
      partner_label: 'Independent intake partner',
      referral_note: 'Human-selected referral for civil reporting guidance.'
    }
  });
  assert.equal(referral.response.status, 201);
  assert.equal(referral.payload.status, 'SENT_QUEUED');
  assert.equal(referral.payload.ai_triage, false);
  assert.equal('referred_by_subject' in referral.payload, false);
  const referralDetail = await call(
    env,
    `/api/app/safeguarding/referral?referral_id=${referral.payload.referral_id}`,
    {token: buyer.token}
  );
  assert.equal(referralDetail.response.status, 200);
  assert.equal(referralDetail.payload.partner_label, 'Independent intake partner');
  const listedReferrals = await call(env, '/api/app/safeguarding/referrals', {token: buyer.token});
  assert.equal(listedReferrals.payload.state, 'ready');
  const replayedReferral = await call(env, '/api/app/safeguarding/referrals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-ref-0000002',
      report_id: report.payload.report_id,
      partner_label: 'Independent intake partner',
      referral_note: 'Human-selected referral for civil reporting guidance.'
    }
  });
  assert.equal(replayedReferral.response.status, 200);
  assert.equal(replayedReferral.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/safeguarding/referrals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-ref-0000003',
      report_id: report.payload.report_id,
      partner_label: 'Hebrew storefront is refused',
      referral_note: 'Human-selected referral for civil reporting guidance.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/safeguarding/referral', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/safeguarding/referral?referral_id=safe-ref-missing-referral-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/safeguarding/referrals?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-safe-ref-0000004',
      report_id: report.payload.report_id,
      partner_label: 'Extra query refused',
      referral_note: 'Human-selected referral for civil reporting guidance.'
    }
  })).response.status, 404);
  const vacantCustodians = await call(env, '/api/app/sacramental-records/custodians', {token: buyer.token});
  assert.equal(vacantCustodians.response.status, 200);
  assert.equal(vacantCustodians.payload.state, 'empty');
  assert.equal(vacantCustodians.payload.person_match_returned, false);
  assert.equal(vacantCustodians.payload.dispatch_promised, false);
  assert.equal((await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-cus-0000001',
      public_slug: 'st-mark-http-archive',
      display_name: 'St. Mark Parish Archives',
      diocese_label: 'Demo Diocese',
      region_code: 'US-NY',
      register_coverage: 'BAPTISM',
      contact_summary: 'Registrar accepts baptism certificate requests by mail.'
    }
  })).response.status, 403);
  const custodian = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-cus-0000002',
      public_slug: 'st-mark-http-archive',
      display_name: 'St. Mark Parish Archives',
      diocese_label: 'Demo Diocese',
      region_code: 'US-NY',
      register_coverage: 'BAPTISM',
      contact_summary: 'Registrar accepts baptism certificate requests by mail.'
    }
  });
  assert.equal(custodian.response.status, 201);
  assert.equal(custodian.payload.person_match_returned, false);
  assert.equal('content_hash' in custodian.payload, false);
  const custodianDetail = await call(
    env,
    `/api/app/sacramental-records/custodian?custodian_id=${custodian.payload.custodian_id}`,
    {token: buyer.token}
  );
  assert.equal(custodianDetail.response.status, 200);
  assert.equal(custodianDetail.payload.public_slug, 'st-mark-http-archive');
  const listedCustodians = await call(
    env,
    '/api/app/sacramental-records/custodians?region_code=US-NY&register_coverage=BAPTISM',
    {token: buyer.token}
  );
  assert.equal(listedCustodians.payload.state, 'ready');
  const replayedCustodian = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-cus-0000002',
      public_slug: 'st-mark-http-archive',
      display_name: 'St. Mark Parish Archives',
      diocese_label: 'Demo Diocese',
      region_code: 'US-NY',
      register_coverage: 'BAPTISM',
      contact_summary: 'Registrar accepts baptism certificate requests by mail.'
    }
  });
  assert.equal(replayedCustodian.response.status, 200);
  assert.equal(replayedCustodian.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-cus-0000003',
      public_slug: 'st-mark-http-archive',
      display_name: 'Duplicate slug',
      diocese_label: 'Demo Diocese',
      region_code: 'US-NY',
      register_coverage: 'BAPTISM',
      contact_summary: 'Duplicate public slug is refused.'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/sacramental-records/custodian?custodian_id=${custodian.payload.custodian_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-records/custodian', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-records/custodian?custodian_id=sac-cus-missing-custodian-0002', {token: buyer.token})).response.status, 404);
  const vacantRecordRequests = await call(env, '/api/app/sacramental-records/requests', {token: buyer.token});
  assert.equal(vacantRecordRequests.response.status, 200);
  assert.equal(vacantRecordRequests.payload.state, 'empty');
  const recordRequest = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000001',
      custodian_id: custodian.payload.custodian_id,
      certificate_type: 'BAPTISM',
      subject_given_name: 'Anna',
      subject_family_name: 'Example',
      event_year: 1990,
      purpose_summary: 'Marriage preparation paperwork.',
      authority_basis: 'SELF',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(recordRequest.response.status, 201);
  assert.equal(recordRequest.payload.status, 'SUBMITTED');
  assert.equal(recordRequest.payload.self, true);
  assert.equal(recordRequest.payload.register_contents_exposed, false);
  assert.equal(recordRequest.payload.kyc_live, false);
  assert.equal(recordRequest.payload.dispatch_promised, false);
  assert.equal('requester_subject' in recordRequest.payload, false);
  const recordRequestDetail = await call(
    env,
    `/api/app/sacramental-records/request?record_request_id=${recordRequest.payload.record_request_id}`,
    {token: buyer.token}
  );
  assert.equal(recordRequestDetail.response.status, 200);
  assert.equal(recordRequestDetail.payload.subject_given_name, 'Anna');
  const listedRecordRequests = await call(env, '/api/app/sacramental-records/requests', {token: buyer.token});
  assert.equal(listedRecordRequests.payload.state, 'ready');
  const replayedRecordRequest = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000001',
      custodian_id: custodian.payload.custodian_id,
      certificate_type: 'BAPTISM',
      subject_given_name: 'Anna',
      subject_family_name: 'Example',
      event_year: 1990,
      purpose_summary: 'Marriage preparation paperwork.',
      authority_basis: 'SELF',
      consent_version: 'sandbox-v1'
    }
  });
  assert.equal(replayedRecordRequest.response.status, 200);
  assert.equal(replayedRecordRequest.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000002',
      custodian_id: custodian.payload.custodian_id,
      certificate_type: 'BAPTISM',
      subject_given_name: 'Anna',
      subject_family_name: 'Example',
      event_year: 1990,
      purpose_summary: 'Hebrew storefront is refused.',
      authority_basis: 'SELF',
      consent_version: 'sandbox-v1',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-records/request', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-records/request?record_request_id=sac-req-missing-request-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/sacramental-records/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000003',
      custodian_id: custodian.payload.custodian_id,
      certificate_type: 'BAPTISM',
      subject_given_name: 'Anna',
      subject_family_name: 'Example',
      event_year: 1990,
      purpose_summary: 'Extra query refused.',
      authority_basis: 'SELF',
      consent_version: 'sandbox-v1'
    }
  })).response.status, 404);
  const vacantCharities = await call(env, '/api/app/catholic-charities', {token: buyer.token});
  assert.equal(vacantCharities.response.status, 200);
  assert.equal(vacantCharities.payload.state, 'empty');
  assert.equal(vacantCharities.payload.aid_promised, false);
  assert.equal(vacantCharities.payload.eligibility_guaranteed, false);
  assert.equal(vacantCharities.payload.live_payment, false);
  assert.equal(vacantCharities.payload.kyc_live, false);
  assert.equal(vacantCharities.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-chr-0000001',
      public_slug: 'mercy-house-http',
      display_name: 'Mercy House',
      mission_summary: 'Housing outreach for Catholic families.',
      focus_area: 'HOUSING',
      region_code: 'US-NY'
    }
  })).response.status, 403);
  const charityA = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-chn-chr-0000001',
      public_slug: 'mercy-house-http',
      display_name: 'Mercy House',
      mission_summary: 'Housing outreach for Catholic families.',
      focus_area: 'HOUSING',
      region_code: 'US-NY'
    }
  });
  assert.equal(charityA.response.status, 201);
  assert.equal(charityA.payload.aid_promised, false);
  assert.equal(charityA.payload.self, true);
  assert.equal('content_hash' in charityA.payload, false);
  const charityB = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-chn-chr-0000002',
      public_slug: 'loaves-outreach-http',
      display_name: 'Loaves Outreach',
      mission_summary: 'Food assistance for Catholic neighbors.',
      focus_area: 'POVERTY',
      region_code: 'US-NY'
    }
  });
  assert.equal(charityB.response.status, 201);
  const charityDetail = await call(
    env,
    `/api/app/catholic-charities/charity?charity_id=${charityA.payload.charity_id}`,
    {token: buyer.token}
  );
  assert.equal(charityDetail.response.status, 200);
  assert.equal(charityDetail.payload.public_slug, 'mercy-house-http');
  assert.equal(charityDetail.payload.live_payment, false);
  const listedCharities = await call(
    env,
    '/api/app/catholic-charities?focus_area=HOUSING&region_code=US-NY',
    {token: buyer.token}
  );
  assert.equal(listedCharities.payload.state, 'ready');
  const replayedCharity = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-chn-chr-0000001',
      public_slug: 'mercy-house-http',
      display_name: 'Mercy House',
      mission_summary: 'Housing outreach for Catholic families.',
      focus_area: 'HOUSING',
      region_code: 'US-NY'
    }
  });
  assert.equal(replayedCharity.response.status, 200);
  assert.equal(replayedCharity.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-chn-chr-0000003',
      public_slug: 'mercy-house-http',
      display_name: 'Duplicate slug',
      mission_summary: 'Duplicate public slug is refused.',
      focus_area: 'HOUSING',
      region_code: 'US-NY'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/catholic-charities/charity?charity_id=${charityA.payload.charity_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/catholic-charities/charity', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/catholic-charities/charity?charity_id=chn-chr-missing-charity-00002', {token: buyer.token})).response.status, 404);
  const vacantCharityPrograms = await call(env, '/api/app/catholic-charities/programs', {token: buyer.token});
  assert.equal(vacantCharityPrograms.response.status, 200);
  assert.equal(vacantCharityPrograms.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-prg-0000001',
      charity_id: charityA.payload.charity_id,
      public_slug: 'mercy-housing-help-http',
      title: 'Mercy housing help',
      program_kind: 'ASSISTANCE',
      summary: 'Sandbox assistance inquiry intake only.'
    }
  })).response.status, 403);
  const charityProgram = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-chn-prg-0000001',
      charity_id: charityA.payload.charity_id,
      public_slug: 'mercy-housing-help-http',
      title: 'Mercy housing help',
      program_kind: 'ASSISTANCE',
      summary: 'Sandbox assistance inquiry intake only.'
    }
  });
  assert.equal(charityProgram.response.status, 201);
  assert.equal(charityProgram.payload.eligibility_guaranteed, false);
  const charityProgramDetail = await call(
    env,
    `/api/app/catholic-charities/program?program_id=${charityProgram.payload.program_id}`,
    {token: buyer.token}
  );
  assert.equal(charityProgramDetail.response.status, 200);
  assert.equal(charityProgramDetail.payload.title, 'Mercy housing help');
  const listedCharityPrograms = await call(
    env,
    '/api/app/catholic-charities/programs?program_kind=ASSISTANCE',
    {token: buyer.token}
  );
  assert.equal(listedCharityPrograms.payload.state, 'ready');
  const vacantComparisons = await call(env, '/api/app/catholic-charities/comparisons', {token: buyer.token});
  assert.equal(vacantComparisons.response.status, 200);
  assert.equal(vacantComparisons.payload.state, 'empty');
  const charityComparison = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-cmp-0000001',
      charity_ids: [charityA.payload.charity_id, charityB.payload.charity_id]
    }
  });
  assert.equal(charityComparison.response.status, 201);
  assert.equal(charityComparison.payload.charities.length, 2);
  assert.equal(charityComparison.payload.aid_promised, false);
  assert.equal(charityComparison.payload.live_payment, false);
  assert.equal('requester_subject' in charityComparison.payload, false);
  const comparisonDetail = await call(
    env,
    `/api/app/catholic-charities/comparison?comparison_id=${charityComparison.payload.comparison_id}`,
    {token: buyer.token}
  );
  assert.equal(comparisonDetail.response.status, 200);
  assert.equal(comparisonDetail.payload.charities.length, 2);
  const listedComparisons = await call(env, '/api/app/catholic-charities/comparisons', {token: buyer.token});
  assert.equal(listedComparisons.payload.state, 'ready');
  const replayedComparison = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-cmp-0000001',
      charity_ids: [charityA.payload.charity_id, charityB.payload.charity_id]
    }
  });
  assert.equal(replayedComparison.response.status, 200);
  assert.equal(replayedComparison.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/catholic-charities/comparison', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/catholic-charities/comparison?comparison_id=chn-cmp-missing-compare-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/catholic-charities/comparisons?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-cmp-0000002',
      charity_ids: [charityA.payload.charity_id, charityB.payload.charity_id]
    }
  })).response.status, 404);
  const vacantInquiries = await call(env, '/api/app/catholic-charities/inquiries', {token: buyer.token});
  assert.equal(vacantInquiries.response.status, 200);
  assert.equal(vacantInquiries.payload.state, 'empty');
  const charityInquiry = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000001',
      charity_id: charityA.payload.charity_id,
      program_id: charityProgram.payload.program_id,
      need_summary: 'Sandbox housing assistance inquiry.',
      preferred_contact: 'IN_APP'
    }
  });
  assert.equal(charityInquiry.response.status, 201);
  assert.equal(charityInquiry.payload.status, 'SUBMITTED');
  assert.equal(charityInquiry.payload.preferred_contact, 'IN_APP');
  assert.equal(charityInquiry.payload.aid_promised, false);
  assert.equal(charityInquiry.payload.eligibility_guaranteed, false);
  assert.equal(charityInquiry.payload.donation_processed, false);
  assert.equal('requester_subject' in charityInquiry.payload, false);
  const inquiryDetail = await call(
    env,
    `/api/app/catholic-charities/inquiry?inquiry_id=${charityInquiry.payload.inquiry_id}`,
    {token: buyer.token}
  );
  assert.equal(inquiryDetail.response.status, 200);
  assert.equal(inquiryDetail.payload.need_summary, 'Sandbox housing assistance inquiry.');
  const listedInquiries = await call(env, '/api/app/catholic-charities/inquiries', {token: buyer.token});
  assert.equal(listedInquiries.payload.state, 'ready');
  const replayedInquiry = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000001',
      charity_id: charityA.payload.charity_id,
      program_id: charityProgram.payload.program_id,
      need_summary: 'Sandbox housing assistance inquiry.',
      preferred_contact: 'IN_APP'
    }
  });
  assert.equal(replayedInquiry.response.status, 200);
  assert.equal(replayedInquiry.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000002',
      charity_id: charityA.payload.charity_id,
      need_summary: 'Hebrew storefront is refused.',
      preferred_contact: 'IN_APP',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000003',
      charity_id: charityA.payload.charity_id,
      need_summary: 'Photos are refused.',
      preferred_contact: 'IN_APP',
      photo: 'need-photo.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000004',
      charity_id: charityA.payload.charity_id,
      need_summary: 'Live email is refused.',
      preferred_contact: 'EMAIL'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiry', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiry?inquiry_id=chn-inq-missing-inquiry-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/catholic-charities/inquiries?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-chn-inq-0000005',
      charity_id: charityA.payload.charity_id,
      need_summary: 'Extra query refused.',
      preferred_contact: 'IN_APP'
    }
  })).response.status, 404);
  const vacantCoachModules = await call(env, '/api/app/cyber-coach/modules', {token: buyer.token});
  assert.equal(vacantCoachModules.response.status, 200);
  assert.equal(vacantCoachModules.payload.state, 'empty');
  assert.equal(vacantCoachModules.payload.safety_guaranteed, false);
  assert.equal(vacantCoachModules.payload.live_email, false);
  assert.equal(vacantCoachModules.payload.automated_account_action, false);
  assert.equal(vacantCoachModules.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-mod-0000001',
      public_slug: 'spot-phishing-http',
      title: 'Spot phishing messages',
      summary: 'Learn common signs of phishing without sharing passwords.',
      topic: 'PHISHING'
    }
  })).response.status, 403);
  const coachModule = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cyc-mod-0000001',
      public_slug: 'spot-phishing-http',
      title: 'Spot phishing messages',
      summary: 'Learn common signs of phishing without sharing passwords.',
      topic: 'PHISHING'
    }
  });
  assert.equal(coachModule.response.status, 201);
  assert.equal(coachModule.payload.safety_guaranteed, false);
  assert.equal(coachModule.payload.self, true);
  assert.equal('content_hash' in coachModule.payload, false);
  const coachModuleDetail = await call(
    env,
    `/api/app/cyber-coach/module?module_id=${coachModule.payload.module_id}`,
    {token: buyer.token}
  );
  assert.equal(coachModuleDetail.response.status, 200);
  assert.equal(coachModuleDetail.payload.public_slug, 'spot-phishing-http');
  const listedCoachModules = await call(
    env,
    '/api/app/cyber-coach/modules?topic=PHISHING',
    {token: buyer.token}
  );
  assert.equal(listedCoachModules.payload.state, 'ready');
  const replayedCoachModule = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cyc-mod-0000001',
      public_slug: 'spot-phishing-http',
      title: 'Spot phishing messages',
      summary: 'Learn common signs of phishing without sharing passwords.',
      topic: 'PHISHING'
    }
  });
  assert.equal(replayedCoachModule.response.status, 200);
  assert.equal(replayedCoachModule.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cyc-mod-0000003',
      public_slug: 'spot-phishing-http',
      title: 'Duplicate slug',
      summary: 'Duplicate public slug is refused.',
      topic: 'PHISHING'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/cyber-coach/module?module_id=${coachModule.payload.module_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/cyber-coach/module', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/cyber-coach/module?module_id=cyc-mod-missing-module-00002', {token: buyer.token})).response.status, 404);
  const vacantCoachGuidance = await call(env, '/api/app/cyber-coach/guidance', {token: buyer.token});
  assert.equal(vacantCoachGuidance.response.status, 200);
  assert.equal(vacantCoachGuidance.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-gde-0000001',
      public_slug: 'high-risk-http',
      title: 'High-risk message guidance',
      risk_level: 'HIGH',
      guidance_body: 'Do not click links or send money. Report the message to a trusted contact.'
    }
  })).response.status, 403);
  const coachGuidance = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cyc-gde-0000001',
      public_slug: 'high-risk-http',
      title: 'High-risk message guidance',
      risk_level: 'HIGH',
      guidance_body: 'Do not click links or send money. Report the message to a trusted contact.'
    }
  });
  assert.equal(coachGuidance.response.status, 201);
  assert.equal(coachGuidance.payload.automated_account_action, false);
  const coachGuidanceDetail = await call(
    env,
    `/api/app/cyber-coach/guide?guidance_id=${coachGuidance.payload.guidance_id}`,
    {token: buyer.token}
  );
  assert.equal(coachGuidanceDetail.response.status, 200);
  assert.equal(coachGuidanceDetail.payload.risk_level, 'HIGH');
  const listedCoachGuidance = await call(
    env,
    '/api/app/cyber-coach/guidance?risk_level=HIGH',
    {token: buyer.token}
  );
  assert.equal(listedCoachGuidance.payload.state, 'ready');
  const replayedCoachGuidance = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cyc-gde-0000001',
      public_slug: 'high-risk-http',
      title: 'High-risk message guidance',
      risk_level: 'HIGH',
      guidance_body: 'Do not click links or send money. Report the message to a trusted contact.'
    }
  });
  assert.equal(replayedCoachGuidance.response.status, 200);
  assert.equal(replayedCoachGuidance.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/cyber-coach/guide', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/cyber-coach/guide?guidance_id=cyc-gde-missing-guide-000002', {token: buyer.token})).response.status, 404);
  const vacantCoachChecks = await call(env, '/api/app/cyber-coach/checks', {token: buyer.token});
  assert.equal(vacantCoachChecks.response.status, 200);
  assert.equal(vacantCoachChecks.payload.state, 'empty');
  const coachCheck = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-chk-0000001',
      channel: 'CHAT',
      redacted_excerpt: 'Please click here immediately and verify your password or your account will be suspended.'
    }
  });
  assert.equal(coachCheck.response.status, 201);
  assert.equal(coachCheck.payload.status, 'ASSESSED');
  assert.equal(coachCheck.payload.assessed_risk, 'HIGH');
  assert.equal(coachCheck.payload.safety_guaranteed, false);
  assert.equal(coachCheck.payload.live_email, false);
  assert.equal(coachCheck.payload.automated_account_action, false);
  assert.equal(coachCheck.payload.exploit_payload, false);
  assert.equal('requester_subject' in coachCheck.payload, false);
  const coachCheckDetail = await call(
    env,
    `/api/app/cyber-coach/check?check_id=${coachCheck.payload.check_id}`,
    {token: buyer.token}
  );
  assert.equal(coachCheckDetail.response.status, 200);
  assert.match(coachCheckDetail.payload.redacted_excerpt, /click here immediately/);
  const listedCoachChecks = await call(env, '/api/app/cyber-coach/checks', {token: buyer.token});
  assert.equal(listedCoachChecks.payload.state, 'ready');
  assert.equal('redacted_excerpt' in listedCoachChecks.payload.items[0], false);
  const replayedCoachCheck = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-chk-0000001',
      channel: 'CHAT',
      redacted_excerpt: 'Please click here immediately and verify your password or your account will be suspended.'
    }
  });
  assert.equal(replayedCoachCheck.response.status, 200);
  assert.equal(replayedCoachCheck.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-chk-0000002',
      channel: 'CHAT',
      redacted_excerpt: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-chk-0000003',
      channel: 'CHAT',
      redacted_excerpt: 'Screenshots are refused.',
      photo: 'screenshot.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/cyber-coach/check', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/cyber-coach/check?check_id=cyc-chk-missing-check-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/cyber-coach/checks?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cyc-chk-0000004',
      channel: 'CHAT',
      redacted_excerpt: 'Extra query refused.'
    }
  })).response.status, 404);
  const vacantToolkitResources = await call(env, '/api/app/support-toolkit/resources', {token: buyer.token});
  assert.equal(vacantToolkitResources.response.status, 200);
  assert.equal(vacantToolkitResources.payload.state, 'empty');
  assert.equal(vacantToolkitResources.payload.safety_guaranteed, false);
  assert.equal(vacantToolkitResources.payload.dispatch_promised, false);
  assert.equal(vacantToolkitResources.payload.live_email, false);
  assert.equal(vacantToolkitResources.payload.anonymity_promised, false);
  assert.equal(vacantToolkitResources.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-res-0000001',
      public_slug: 'quiet-prayer-http',
      title: 'Quiet prayer card',
      summary: 'A short Catholic prayer for people who need a discreet reminder.',
      resource_kind: 'PRAYER',
      discreet_mode: true
    }
  })).response.status, 403);
  const toolkitResource = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-pct-res-0000001',
      public_slug: 'quiet-prayer-http',
      title: 'Quiet prayer card',
      summary: 'A short Catholic prayer for people who need a discreet reminder.',
      resource_kind: 'PRAYER',
      discreet_mode: true
    }
  });
  assert.equal(toolkitResource.response.status, 201);
  assert.equal(toolkitResource.payload.safety_guaranteed, false);
  assert.equal(toolkitResource.payload.self, true);
  assert.equal('content_hash' in toolkitResource.payload, false);
  const toolkitResourceDetail = await call(
    env,
    `/api/app/support-toolkit/resource?resource_id=${toolkitResource.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(toolkitResourceDetail.response.status, 200);
  assert.equal(toolkitResourceDetail.payload.public_slug, 'quiet-prayer-http');
  const listedToolkitResources = await call(
    env,
    '/api/app/support-toolkit/resources?resource_kind=PRAYER&discreet=1',
    {token: buyer.token}
  );
  assert.equal(listedToolkitResources.payload.state, 'ready');
  const replayedToolkitResource = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-pct-res-0000001',
      public_slug: 'quiet-prayer-http',
      title: 'Quiet prayer card',
      summary: 'A short Catholic prayer for people who need a discreet reminder.',
      resource_kind: 'PRAYER',
      discreet_mode: true
    }
  });
  assert.equal(replayedToolkitResource.response.status, 200);
  assert.equal(replayedToolkitResource.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-pct-res-0000003',
      public_slug: 'quiet-prayer-http',
      title: 'Duplicate slug',
      summary: 'Duplicate public slug is refused.',
      resource_kind: 'PRAYER',
      discreet_mode: true
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/support-toolkit/resource?resource_id=${toolkitResource.payload.resource_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/support-toolkit/resource', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/resource?resource_id=pct-res-missing-resource-0002', {token: buyer.token})).response.status, 404);
  const vacantToolkitGuides = await call(env, '/api/app/support-toolkit/guides', {token: buyer.token});
  assert.equal(vacantToolkitGuides.response.status, 200);
  assert.equal(vacantToolkitGuides.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-gde-0000001',
      public_slug: 'safer-messaging-http',
      title: 'Safer messaging basics',
      summary: 'Keep communications ordinary and avoid inventing covert methods.',
      guide_body: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
    }
  })).response.status, 403);
  const toolkitGuide = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-pct-gde-0000001',
      public_slug: 'safer-messaging-http',
      title: 'Safer messaging basics',
      summary: 'Keep communications ordinary and avoid inventing covert methods.',
      guide_body: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
    }
  });
  assert.equal(toolkitGuide.response.status, 201);
  assert.equal(toolkitGuide.payload.law_evasion, false);
  const toolkitGuideDetail = await call(
    env,
    `/api/app/support-toolkit/guide?guide_id=${toolkitGuide.payload.guide_id}`,
    {token: buyer.token}
  );
  assert.equal(toolkitGuideDetail.response.status, 200);
  assert.equal(toolkitGuideDetail.payload.public_slug, 'safer-messaging-http');
  const listedToolkitGuides = await call(env, '/api/app/support-toolkit/guides', {token: buyer.token});
  assert.equal(listedToolkitGuides.payload.state, 'ready');
  const replayedToolkitGuide = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-pct-gde-0000001',
      public_slug: 'safer-messaging-http',
      title: 'Safer messaging basics',
      summary: 'Keep communications ordinary and avoid inventing covert methods.',
      guide_body: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
    }
  });
  assert.equal(replayedToolkitGuide.response.status, 200);
  assert.equal(replayedToolkitGuide.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/support-toolkit/guide', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/guide?guide_id=pct-gde-missing-guide-000002', {token: buyer.token})).response.status, 404);
  const vacantToolkitRequests = await call(env, '/api/app/support-toolkit/requests', {token: buyer.token});
  assert.equal(vacantToolkitRequests.response.status, 200);
  assert.equal(vacantToolkitRequests.payload.state, 'empty');
  const toolkitRequest = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000001',
      region_code: 'US-NY',
      need_summary: 'Need a discreet prayer resource for a friend in a high-risk region.',
      preferred_contact: 'IN_APP'
    }
  });
  assert.equal(toolkitRequest.response.status, 201);
  assert.equal(toolkitRequest.payload.status, 'SUBMITTED');
  assert.equal(toolkitRequest.payload.safety_guaranteed, false);
  assert.equal(toolkitRequest.payload.dispatch_promised, false);
  assert.equal(toolkitRequest.payload.live_email, false);
  assert.equal(toolkitRequest.payload.anonymity_promised, false);
  assert.equal('requester_subject' in toolkitRequest.payload, false);
  const toolkitRequestDetail = await call(
    env,
    `/api/app/support-toolkit/request?support_request_id=${toolkitRequest.payload.support_request_id}`,
    {token: buyer.token}
  );
  assert.equal(toolkitRequestDetail.response.status, 200);
  assert.match(toolkitRequestDetail.payload.need_summary, /discreet prayer/);
  const listedToolkitRequests = await call(env, '/api/app/support-toolkit/requests', {token: buyer.token});
  assert.equal(listedToolkitRequests.payload.state, 'ready');
  assert.equal('need_summary' in listedToolkitRequests.payload.items[0], false);
  const replayedToolkitRequest = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000001',
      region_code: 'US-NY',
      need_summary: 'Need a discreet prayer resource for a friend in a high-risk region.',
      preferred_contact: 'IN_APP'
    }
  });
  assert.equal(replayedToolkitRequest.response.status, 200);
  assert.equal(replayedToolkitRequest.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000002',
      region_code: 'US-NY',
      need_summary: 'Hebrew storefront is refused.',
      preferred_contact: 'IN_APP',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000003',
      region_code: 'US-NY',
      need_summary: 'Photos are refused.',
      preferred_contact: 'IN_APP',
      photo: 'need-photo.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000005',
      anonymous: true,
      region_code: 'US-NY',
      need_summary: 'Anonymous intake is refused.',
      preferred_contact: 'IN_APP'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000006',
      region_code: 'US-NY',
      need_summary: 'Live email is refused.',
      preferred_contact: 'EMAIL'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/request', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/support-toolkit/request?support_request_id=pct-sup-missing-support-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/support-toolkit/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-pct-sup-0000004',
      region_code: 'US-NY',
      need_summary: 'Extra query refused.',
      preferred_contact: 'IN_APP'
    }
  })).response.status, 404);
  const vacantVolunteerApplications = await call(env, '/api/app/volunteer/applications', {token: buyer.token});
  assert.equal(vacantVolunteerApplications.response.status, 200);
  assert.equal(vacantVolunteerApplications.payload.state, 'empty');
  assert.equal(vacantVolunteerApplications.payload.live_email, false);
  assert.equal(vacantVolunteerApplications.payload.safeguarding_guaranteed, false);
  const volunteerApplication = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-app-0000001',
      parish_label: 'St. Mark Parish http',
      role_interest: 'Hospitality ministry'
    }
  });
  assert.equal(volunteerApplication.response.status, 201);
  assert.equal(volunteerApplication.payload.status, 'SUBMITTED');
  assert.equal(volunteerApplication.payload.self, true);
  assert.equal('applicant_subject' in volunteerApplication.payload, false);
  const volunteerApplicationDetail = await call(
    env,
    `/api/app/volunteer/application?application_id=${volunteerApplication.payload.application_id}`,
    {token: buyer.token}
  );
  assert.equal(volunteerApplicationDetail.response.status, 200);
  assert.equal(volunteerApplicationDetail.payload.role_interest, 'Hospitality ministry');
  const listedVolunteerApplications = await call(env, '/api/app/volunteer/applications', {token: buyer.token});
  assert.equal(listedVolunteerApplications.payload.state, 'ready');
  assert.equal('role_interest' in listedVolunteerApplications.payload.items[0], false);
  const replayedVolunteerApplication = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-app-0000001',
      parish_label: 'St. Mark Parish http',
      role_interest: 'Hospitality ministry'
    }
  });
  assert.equal(replayedVolunteerApplication.response.status, 200);
  assert.equal(replayedVolunteerApplication.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-app-0000002',
      parish_label: 'Hebrew storefront is refused.',
      role_interest: 'Hospitality ministry',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-app-0000003',
      parish_label: 'Photos are refused.',
      role_interest: 'Hospitality ministry',
      photo: 'id-photo.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/application', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/application?application_id=vol-app-missing-application-02', {token: buyer.token})).response.status, 404);
  const vacantVolunteerModules = await call(env, '/api/app/volunteer/training', {token: buyer.token});
  assert.equal(vacantVolunteerModules.response.status, 200);
  assert.equal(vacantVolunteerModules.payload.state, 'empty');
  assert.equal(vacantVolunteerModules.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-trn-0000001',
      public_slug: 'safe-environment-http',
      title: 'Safe environment training',
      required: true,
      renew_every_days: 365
    }
  })).response.status, 403);
  const volunteerModule = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vol-trn-0000001',
      public_slug: 'safe-environment-http',
      title: 'Safe environment training',
      required: true,
      renew_every_days: 365
    }
  });
  assert.equal(volunteerModule.response.status, 201);
  assert.equal(volunteerModule.payload.required, true);
  const volunteerModuleDetail = await call(
    env,
    `/api/app/volunteer/module?training_module_id=${volunteerModule.payload.training_module_id}`,
    {token: buyer.token}
  );
  assert.equal(volunteerModuleDetail.response.status, 200);
  assert.equal(volunteerModuleDetail.payload.public_slug, 'safe-environment-http');
  const listedVolunteerModules = await call(
    env,
    '/api/app/volunteer/training?required=1',
    {token: buyer.token}
  );
  assert.equal(listedVolunteerModules.payload.state, 'ready');
  const replayedVolunteerModule = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vol-trn-0000001',
      public_slug: 'safe-environment-http',
      title: 'Safe environment training',
      required: true,
      renew_every_days: 365
    }
  });
  assert.equal(replayedVolunteerModule.response.status, 200);
  assert.equal(replayedVolunteerModule.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-vol-trn-0000003',
      public_slug: 'safe-environment-http',
      title: 'Duplicate slug',
      required: true,
      renew_every_days: 365
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/volunteer/module?training_module_id=${volunteerModule.payload.training_module_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/volunteer/module', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/module?training_module_id=vol-trn-missing-training-00002', {token: buyer.token})).response.status, 404);
  const vacantVolunteerCompletions = await call(env, '/api/app/volunteer/completions', {token: buyer.token});
  assert.equal(vacantVolunteerCompletions.response.status, 200);
  assert.equal(vacantVolunteerCompletions.payload.state, 'empty');
  const volunteerCompletion = await call(env, '/api/app/volunteer/completions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-cmp-0000001',
      training_module_id: volunteerModule.payload.training_module_id
    }
  });
  assert.equal(volunteerCompletion.response.status, 201);
  assert.equal(volunteerCompletion.payload.status, 'COMPLETE');
  assert.equal(volunteerCompletion.payload.employment_decision, false);
  const volunteerCompletionDetail = await call(
    env,
    `/api/app/volunteer/completion?completion_id=${volunteerCompletion.payload.completion_id}`,
    {token: buyer.token}
  );
  assert.equal(volunteerCompletionDetail.response.status, 200);
  assert.ok(volunteerCompletionDetail.payload.expires_at > volunteerCompletionDetail.payload.completed_at);
  const listedVolunteerCompletions = await call(env, '/api/app/volunteer/completions', {token: buyer.token});
  assert.equal(listedVolunteerCompletions.payload.state, 'ready');
  const replayedVolunteerCompletion = await call(env, '/api/app/volunteer/completions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-cmp-0000001',
      training_module_id: volunteerModule.payload.training_module_id
    }
  });
  assert.equal(replayedVolunteerCompletion.response.status, 200);
  assert.equal(replayedVolunteerCompletion.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/volunteer/completion', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/completion?completion_id=vol-cmp-missing-complete-00002', {token: buyer.token})).response.status, 404);
  const vacantVolunteerNotifications = await call(env, '/api/app/volunteer/notifications', {token: buyer.token});
  assert.equal(vacantVolunteerNotifications.response.status, 200);
  assert.equal(vacantVolunteerNotifications.payload.state, 'empty');
  const volunteerNotification = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000001',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'IN_APP'
    }
  });
  assert.equal(volunteerNotification.response.status, 201);
  assert.equal(volunteerNotification.payload.status, 'QUEUED');
  assert.equal(volunteerNotification.payload.live_email, false);
  assert.equal(volunteerNotification.payload.email_sent, false);
  const volunteerNotificationDetail = await call(
    env,
    `/api/app/volunteer/notification?notification_id=${volunteerNotification.payload.notification_id}`,
    {token: buyer.token}
  );
  assert.equal(volunteerNotificationDetail.response.status, 200);
  assert.equal(volunteerNotificationDetail.payload.channel, 'IN_APP');
  const listedVolunteerNotifications = await call(env, '/api/app/volunteer/notifications', {token: buyer.token});
  assert.equal(listedVolunteerNotifications.payload.state, 'ready');
  const replayedVolunteerNotification = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000001',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'IN_APP'
    }
  });
  assert.equal(replayedVolunteerNotification.response.status, 200);
  assert.equal(replayedVolunteerNotification.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000002',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'IN_APP',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000003',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'IN_APP',
      photo: 'notice.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000005',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'EMAIL'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/notification', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/volunteer/notification?notification_id=vol-ntf-missing-notify-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/volunteer/notifications?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-vol-ntf-0000004',
      training_module_id: volunteerModule.payload.training_module_id,
      channel: 'IN_APP'
    }
  })).response.status, 404);
  const vacantFactClaims = await call(env, '/api/app/fact-checker/claims', {token: buyer.token});
  assert.equal(vacantFactClaims.response.status, 200);
  assert.equal(vacantFactClaims.payload.state, 'empty');
  assert.equal(vacantFactClaims.payload.public, false);
  assert.equal(vacantFactClaims.payload.ai_authorized, false);
  assert.equal(vacantFactClaims.payload.autonomous_theology, false);
  const factClaim = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-clm-0000001',
      claim_text: 'The Catechism teaches the dignity of the human person.',
      context_note: 'Private sandbox claim'
    }
  });
  assert.equal(factClaim.response.status, 201);
  assert.equal(factClaim.payload.status, 'SUBMITTED');
  assert.equal(factClaim.payload.public, false);
  assert.equal(factClaim.payload.ai_authorized, false);
  const factClaimDetail = await call(
    env,
    `/api/app/fact-checker/claim?claim_id=${factClaim.payload.claim_id}`,
    {token: buyer.token}
  );
  assert.equal(factClaimDetail.response.status, 200);
  assert.equal(factClaimDetail.payload.claim_text, 'The Catechism teaches the dignity of the human person.');
  assert.equal('claim_text' in (await call(env, '/api/app/fact-checker/claims', {token: buyer.token})).payload.items[0], false);
  const replayedFactClaim = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-clm-0000001',
      claim_text: 'The Catechism teaches the dignity of the human person.',
      context_note: 'Private sandbox claim'
    }
  });
  assert.equal(replayedFactClaim.response.status, 200);
  assert.equal(replayedFactClaim.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-clm-0000002',
      claim_text: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-clm-0000003',
      claim_text: 'Photos are refused.',
      photo: 'claim.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/fact-checker/claim', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/fact-checker/claim?claim_id=fac-clm-missing-claim-0000002', {token: buyer.token})).response.status, 404);
  const vacantFactSources = await call(env, '/api/app/fact-checker/sources', {token: buyer.token});
  assert.equal(vacantFactSources.response.status, 200);
  assert.equal(vacantFactSources.payload.state, 'empty');
  assert.equal(vacantFactSources.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-src-0000001',
      public_slug: 'catechism-excerpt-http',
      title: 'Catechism of the Catholic Church',
      edition_label: 'Second edition',
      locator: 'CCC 1700',
      provenance_summary: 'Published Catechism excerpt locator'
    }
  })).response.status, 403);
  const factSource = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-src-0000001',
      public_slug: 'catechism-excerpt-http',
      title: 'Catechism of the Catholic Church',
      edition_label: 'Second edition',
      locator: 'CCC 1700',
      provenance_summary: 'Published Catechism excerpt locator'
    }
  });
  assert.equal(factSource.response.status, 201);
  assert.equal(factSource.payload.status, 'PUBLISHED');
  assert.equal(factSource.payload.teaching_authority, false);
  const factSourceDetail = await call(
    env,
    `/api/app/fact-checker/source?authority_source_id=${factSource.payload.authority_source_id}`,
    {token: buyer.token}
  );
  assert.equal(factSourceDetail.response.status, 200);
  assert.equal(factSourceDetail.payload.public_slug, 'catechism-excerpt-http');
  const listedFactSources = await call(
    env,
    '/api/app/fact-checker/sources?q=catechism',
    {token: buyer.token}
  );
  assert.equal(listedFactSources.payload.state, 'ready');
  assert.equal(listedFactSources.payload.items[0].locator, 'CCC 1700');
  const replayedFactSource = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-src-0000001',
      public_slug: 'catechism-excerpt-http',
      title: 'Catechism of the Catholic Church',
      edition_label: 'Second edition',
      locator: 'CCC 1700',
      provenance_summary: 'Published Catechism excerpt locator'
    }
  });
  assert.equal(replayedFactSource.response.status, 200);
  assert.equal(replayedFactSource.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-src-0000003',
      public_slug: 'catechism-excerpt-http',
      title: 'Duplicate slug',
      edition_label: 'Second edition',
      locator: 'CCC 1701',
      provenance_summary: 'Duplicate slug'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/fact-checker/source?authority_source_id=${factSource.payload.authority_source_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/fact-checker/source', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/fact-checker/source?authority_source_id=fac-src-missing-source-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/fact-checker/reviews', {token: buyer.token})).response.status, 403);
  const vacantFactReviews = await call(env, '/api/app/fact-checker/reviews', {token: ownerToken});
  assert.equal(vacantFactReviews.response.status, 200);
  assert.equal(vacantFactReviews.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/fact-checker/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rev-0000001',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Human-recorded supporting locator. Autonomous theology is off.'
    }
  })).response.status, 403);
  const factReview = await call(env, '/api/app/fact-checker/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rev-0000001',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Human-recorded supporting locator. Autonomous theology is off.'
    }
  });
  assert.equal(factReview.response.status, 201);
  assert.equal(factReview.payload.status, 'RECORDED');
  assert.equal(factReview.payload.ai_authorized, false);
  assert.equal(factReview.payload.autonomous_theology, false);
  const factReviewDetail = await call(
    env,
    `/api/app/fact-checker/review?review_id=${factReview.payload.review_id}`,
    {token: ownerToken}
  );
  assert.equal(factReviewDetail.response.status, 200);
  assert.equal(factReviewDetail.payload.decision_summary, 'Human-recorded supporting locator. Autonomous theology is off.');
  const listedFactReviews = await call(env, '/api/app/fact-checker/reviews', {token: ownerToken});
  assert.equal(listedFactReviews.payload.state, 'ready');
  assert.equal('decision_summary' in listedFactReviews.payload.items[0], false);
  const replayedFactReview = await call(env, '/api/app/fact-checker/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rev-0000001',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Human-recorded supporting locator. Autonomous theology is off.'
    }
  });
  assert.equal(replayedFactReview.response.status, 200);
  assert.equal(replayedFactReview.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/fact-checker/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rev-0000002',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/fact-checker/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rev-0000003',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Photos are refused.',
      photo: 'review.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/fact-checker/review', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/fact-checker/review?review_id=fac-rev-missing-review-0000002', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/fact-checker/reviews?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rev-0000004',
      claim_id: factClaim.payload.claim_id,
      evidence_stance: 'SUPPORTING',
      authority_source_id: factSource.payload.authority_source_id,
      decision_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantEthicsProjects = await call(env, '/api/app/ethics/projects', {token: buyer.token});
  assert.equal(vacantEthicsProjects.response.status, 200);
  assert.equal(vacantEthicsProjects.payload.state, 'empty');
  assert.equal(vacantEthicsProjects.payload.autonomous_theology, false);
  assert.equal(vacantEthicsProjects.payload.personalized_advice, false);
  assert.equal((await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-prj-0000002',
      title: 'Personal medical ethics',
      question_summary: 'Should I leave my spouse after this diagnosis from my doctor?'
    }
  })).response.status, 400);
  const ethicsProject = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-prj-0000001',
      title: 'Dignity of work question',
      question_summary: 'How do Catholic social teachings address dignity of work in general terms?'
    }
  });
  assert.equal(ethicsProject.response.status, 201);
  assert.equal(ethicsProject.payload.status, 'OPEN');
  assert.equal(ethicsProject.payload.personalized_advice, false);
  const ethicsProjectDetail = await call(
    env,
    `/api/app/ethics/project?project_id=${ethicsProject.payload.project_id}`,
    {token: buyer.token}
  );
  assert.equal(ethicsProjectDetail.response.status, 200);
  assert.equal(ethicsProjectDetail.payload.question_summary, 'How do Catholic social teachings address dignity of work in general terms?');
  assert.equal('question_summary' in (await call(env, '/api/app/ethics/projects', {token: buyer.token})).payload.items[0], false);
  const replayedEthicsProject = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-prj-0000001',
      title: 'Dignity of work question',
      question_summary: 'How do Catholic social teachings address dignity of work in general terms?'
    }
  });
  assert.equal(replayedEthicsProject.response.status, 200);
  assert.equal(replayedEthicsProject.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-prj-0000003',
      title: 'Hebrew storefront is refused.',
      question_summary: 'How do Catholic social teachings address dignity of work in general terms?',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-prj-0000004',
      title: 'Photos are refused.',
      question_summary: 'How do Catholic social teachings address dignity of work in general terms?',
      photo: 'project.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/ethics/project', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ethics/project?project_id=eth-prj-missing-project-00002', {token: buyer.token})).response.status, 404);
  const vacantEthicsDocuments = await call(env, '/api/app/ethics/documents', {token: buyer.token});
  assert.equal(vacantEthicsDocuments.response.status, 200);
  assert.equal(vacantEthicsDocuments.payload.state, 'empty');
  assert.equal(vacantEthicsDocuments.payload.can_publish, false);
  assert.equal((await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-doc-0000001',
      public_slug: 'laborem-exercens-http',
      title: 'Laborem Exercens excerpt',
      authority_level: 'PAPAL',
      edition_label: 'HTTP edition',
      locator: 'LE http §1'
    }
  })).response.status, 403);
  const ethicsDocument = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eth-doc-0000001',
      public_slug: 'laborem-exercens-http',
      title: 'Laborem Exercens excerpt',
      authority_level: 'PAPAL',
      edition_label: 'HTTP edition',
      locator: 'LE http §1'
    }
  });
  assert.equal(ethicsDocument.response.status, 201);
  assert.equal(ethicsDocument.payload.status, 'PUBLISHED');
  assert.equal(ethicsDocument.payload.teaching_authority, false);
  const ethicsDocumentB = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eth-doc-0000002',
      public_slug: 'centesimus-annus-http',
      title: 'Centesimus Annus excerpt',
      authority_level: 'PAPAL',
      edition_label: 'HTTP edition',
      locator: 'CA http §1'
    }
  });
  assert.equal(ethicsDocumentB.response.status, 201);
  const ethicsDocumentDetail = await call(
    env,
    `/api/app/ethics/document?document_id=${ethicsDocument.payload.document_id}`,
    {token: buyer.token}
  );
  assert.equal(ethicsDocumentDetail.response.status, 200);
  assert.equal(ethicsDocumentDetail.payload.public_slug, 'laborem-exercens-http');
  const listedEthicsDocuments = await call(
    env,
    '/api/app/ethics/documents?q=laborem',
    {token: buyer.token}
  );
  assert.equal(listedEthicsDocuments.payload.state, 'ready');
  assert.equal(listedEthicsDocuments.payload.items.length, 1);
  const replayedEthicsDocument = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eth-doc-0000001',
      public_slug: 'laborem-exercens-http',
      title: 'Laborem Exercens excerpt',
      authority_level: 'PAPAL',
      edition_label: 'HTTP edition',
      locator: 'LE http §1'
    }
  });
  assert.equal(replayedEthicsDocument.response.status, 200);
  assert.equal(replayedEthicsDocument.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eth-doc-0000003',
      public_slug: 'laborem-exercens-http',
      title: 'Duplicate slug',
      authority_level: 'PAPAL',
      edition_label: 'HTTP edition',
      locator: 'LE http §2'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/ethics/document?document_id=${ethicsDocument.payload.document_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/ethics/document', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ethics/document?document_id=eth-doc-missing-document-00002', {token: buyer.token})).response.status, 404);
  const vacantEthicsComparisons = await call(env, '/api/app/ethics/comparisons', {token: buyer.token});
  assert.equal(vacantEthicsComparisons.response.status, 200);
  assert.equal(vacantEthicsComparisons.payload.state, 'empty');
  const ethicsComparison = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-cmp-0000001',
      project_id: ethicsProject.payload.project_id,
      document_ids: [ethicsDocument.payload.document_id, ethicsDocumentB.payload.document_id],
      comparison_summary: 'Apparent tension remains unresolved pending qualified review.',
      unresolved_conflict: true
    }
  });
  assert.equal(ethicsComparison.response.status, 201);
  assert.equal(ethicsComparison.payload.status, 'BLOCKED');
  assert.equal(ethicsComparison.payload.publication_allowed, false);
  assert.equal(ethicsComparison.payload.autonomous_theology, false);
  const ethicsComparisonDetail = await call(
    env,
    `/api/app/ethics/comparison?comparison_id=${ethicsComparison.payload.comparison_id}`,
    {token: buyer.token}
  );
  assert.equal(ethicsComparisonDetail.response.status, 200);
  assert.equal(ethicsComparisonDetail.payload.comparison_summary, 'Apparent tension remains unresolved pending qualified review.');
  const listedEthicsComparisons = await call(env, '/api/app/ethics/comparisons', {token: buyer.token});
  assert.equal(listedEthicsComparisons.payload.state, 'ready');
  assert.equal('comparison_summary' in listedEthicsComparisons.payload.items[0], false);
  const replayedEthicsComparison = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-cmp-0000001',
      project_id: ethicsProject.payload.project_id,
      document_ids: [ethicsDocument.payload.document_id, ethicsDocumentB.payload.document_id],
      comparison_summary: 'Apparent tension remains unresolved pending qualified review.',
      unresolved_conflict: true
    }
  });
  assert.equal(replayedEthicsComparison.response.status, 200);
  assert.equal(replayedEthicsComparison.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-cmp-0000002',
      project_id: ethicsProject.payload.project_id,
      document_ids: [ethicsDocument.payload.document_id, ethicsDocumentB.payload.document_id],
      comparison_summary: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-cmp-0000003',
      project_id: ethicsProject.payload.project_id,
      document_ids: [ethicsDocument.payload.document_id, ethicsDocumentB.payload.document_id],
      comparison_summary: 'Photos are refused.',
      photo: 'compare.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/ethics/comparison', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ethics/comparison?comparison_id=eth-cmp-missing-compare-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/ethics/comparisons?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eth-cmp-0000004',
      project_id: ethicsProject.payload.project_id,
      document_ids: [ethicsDocument.payload.document_id, ethicsDocumentB.payload.document_id],
      comparison_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantSchedulingOfferings = await call(env, '/api/app/sacramental-scheduling/offerings', {token: buyer.token});
  assert.equal(vacantSchedulingOfferings.response.status, 200);
  assert.equal(vacantSchedulingOfferings.payload.state, 'empty');
  assert.equal(vacantSchedulingOfferings.payload.eligibility_implied, false);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-off-0000001',
      parish_id: 'parish-http-000001',
      public_slug: 'baptism-prep-http',
      sacrament_type: 'BAPTISM',
      title: 'Parish baptism preparation',
      preparation_version: 'prep-v1',
      preparation_summary: 'Attend orientation and submit parish packet.',
      capacity_per_slot: 1
    }
  })).response.status, 403);
  const schedulingOffering = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-off-0000001',
      parish_id: 'parish-http-000001',
      public_slug: 'baptism-prep-http',
      sacrament_type: 'BAPTISM',
      title: 'Parish baptism preparation',
      preparation_version: 'prep-v1',
      preparation_summary: 'Attend orientation and submit parish packet.',
      capacity_per_slot: 1
    }
  });
  assert.equal(schedulingOffering.response.status, 201);
  assert.equal(schedulingOffering.payload.status, 'PUBLISHED');
  const schedulingOfferingDetail = await call(
    env,
    `/api/app/sacramental-scheduling/offering?offering_id=${schedulingOffering.payload.offering_id}`,
    {token: buyer.token}
  );
  assert.equal(schedulingOfferingDetail.response.status, 200);
  assert.equal(schedulingOfferingDetail.payload.public_slug, 'baptism-prep-http');
  const listedSchedulingOfferings = await call(
    env,
    '/api/app/sacramental-scheduling/offerings?q=baptism',
    {token: buyer.token}
  );
  assert.equal(listedSchedulingOfferings.payload.state, 'ready');
  const replayedSchedulingOffering = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-off-0000001',
      parish_id: 'parish-http-000001',
      public_slug: 'baptism-prep-http',
      sacrament_type: 'BAPTISM',
      title: 'Parish baptism preparation',
      preparation_version: 'prep-v1',
      preparation_summary: 'Attend orientation and submit parish packet.',
      capacity_per_slot: 1
    }
  });
  assert.equal(replayedSchedulingOffering.response.status, 200);
  assert.equal(replayedSchedulingOffering.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-off-0000003',
      parish_id: 'parish-http-000001',
      public_slug: 'baptism-prep-http',
      sacrament_type: 'BAPTISM',
      title: 'Duplicate slug',
      preparation_version: 'prep-v2',
      preparation_summary: 'Duplicate slug',
      capacity_per_slot: 1
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/sacramental-scheduling/offering?offering_id=${schedulingOffering.payload.offering_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offering', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offering?offering_id=sac-off-missing-offering-0002', {token: buyer.token})).response.status, 404);
  const vacantSchedulingRequests = await call(env, '/api/app/sacramental-scheduling/requests', {token: buyer.token});
  assert.equal(vacantSchedulingRequests.response.status, 200);
  assert.equal(vacantSchedulingRequests.payload.state, 'empty');
  const schedulingRequest = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000001',
      offering_id: schedulingOffering.payload.offering_id,
      candidate_given_name: 'Anna',
      candidate_family_name: 'Example',
      preference_window: 'Spring weekday mornings',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(schedulingRequest.response.status, 201);
  assert.equal(schedulingRequest.payload.status, 'SUBMITTED');
  assert.equal(schedulingRequest.payload.appointment_implied, false);
  const schedulingRequestDetail = await call(
    env,
    `/api/app/sacramental-scheduling/request?appointment_request_id=${schedulingRequest.payload.appointment_request_id}`,
    {token: buyer.token}
  );
  assert.equal(schedulingRequestDetail.response.status, 200);
  assert.equal(schedulingRequestDetail.payload.candidate_given_name, 'Anna');
  assert.equal('candidate_given_name' in (await call(env, '/api/app/sacramental-scheduling/requests', {token: buyer.token})).payload.items[0], false);
  const replayedSchedulingRequest = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000001',
      offering_id: schedulingOffering.payload.offering_id,
      candidate_given_name: 'Anna',
      candidate_family_name: 'Example',
      preference_window: 'Spring weekday mornings',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(replayedSchedulingRequest.response.status, 200);
  assert.equal(replayedSchedulingRequest.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000002',
      offering_id: schedulingOffering.payload.offering_id,
      candidate_given_name: 'Anna',
      candidate_family_name: 'Example',
      preference_window: 'Hebrew storefront is refused.',
      authority_basis: 'PARENT_GUARDIAN',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000003',
      offering_id: schedulingOffering.payload.offering_id,
      candidate_given_name: 'Anna',
      candidate_family_name: 'Example',
      preference_window: 'Photos are refused.',
      authority_basis: 'PARENT_GUARDIAN',
      photo: 'id-photo.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/request', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/request?appointment_request_id=sac-req-missing-request-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-req-0000004',
      offering_id: schedulingOffering.payload.offering_id,
      candidate_given_name: 'Anna',
      candidate_family_name: 'Example',
      preference_window: 'Extra query is refused.',
      authority_basis: 'PARENT_GUARDIAN'
    }
  })).response.status, 404);
  const listedSchedulingPrep = await call(env, '/api/app/sacramental-scheduling/preparation', {token: buyer.token});
  assert.equal(listedSchedulingPrep.payload.state, 'ready');
  const schedulingPrepItem = listedSchedulingPrep.payload.items[0];
  const schedulingPrepDetail = await call(
    env,
    `/api/app/sacramental-scheduling/item?preparation_item_id=${schedulingPrepItem.preparation_item_id}`,
    {token: buyer.token}
  );
  assert.equal(schedulingPrepDetail.response.status, 200);
  assert.equal(schedulingPrepDetail.payload.item_code, 'PARISH_PACKET');
  const recordedSchedulingPrep = await call(env, '/api/app/sacramental-scheduling/preparation', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-prep-0000001',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      item_code: 'PARISH_PACKET',
      status: 'SUBMITTED'
    }
  });
  assert.equal(recordedSchedulingPrep.response.status, 201);
  assert.equal(recordedSchedulingPrep.payload.status, 'SUBMITTED');
  const replayedSchedulingPrep = await call(env, '/api/app/sacramental-scheduling/preparation', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-prep-0000001',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      item_code: 'PARISH_PACKET',
      status: 'SUBMITTED'
    }
  });
  assert.equal(replayedSchedulingPrep.response.status, 200);
  assert.equal(replayedSchedulingPrep.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/preparation', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-prep-0000002',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      item_code: 'PARISH_PACKET',
      status: 'REVIEWED'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/item', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/item?preparation_item_id=sac-prep-missing-item-0000002', {token: buyer.token})).response.status, 404);
  const vacantSchedulingOffers = await call(env, '/api/app/sacramental-scheduling/offers', {token: buyer.token});
  assert.equal(vacantSchedulingOffers.response.status, 200);
  assert.equal(vacantSchedulingOffers.payload.state, 'empty');
  const httpSlotStart = Math.floor(Date.now() / 1000) + 86400;
  const httpSlotExpires = httpSlotStart + 86400;
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-slot-0000001',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      slot_start_at: httpSlotStart,
      expires_at: httpSlotExpires
    }
  })).response.status, 403);
  const schedulingOffer = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-slot-0000001',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      slot_start_at: httpSlotStart,
      expires_at: httpSlotExpires
    }
  });
  assert.equal(schedulingOffer.response.status, 201);
  assert.equal(schedulingOffer.payload.status, 'OFFERED');
  assert.equal(schedulingOffer.payload.notification_status, 'QUEUED');
  assert.equal(schedulingOffer.payload.live_email, false);
  const schedulingOfferDetail = await call(
    env,
    `/api/app/sacramental-scheduling/offer?offer_id=${schedulingOffer.payload.offer_id}`,
    {token: buyer.token}
  );
  assert.equal(schedulingOfferDetail.response.status, 200);
  assert.equal(schedulingOfferDetail.payload.status, 'OFFERED');
  const listedSchedulingOffers = await call(env, '/api/app/sacramental-scheduling/offers', {token: buyer.token});
  assert.equal(listedSchedulingOffers.payload.state, 'ready');
  const acceptedSchedulingOffer = await call(env, '/api/app/sacramental-scheduling/accept', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-acc-0000001',
      offer_id: schedulingOffer.payload.offer_id
    }
  });
  assert.equal(acceptedSchedulingOffer.response.status, 201);
  assert.equal(acceptedSchedulingOffer.payload.status, 'ACCEPTED');
  assert.equal(acceptedSchedulingOffer.payload.notification_status, 'SENT_QUEUED');
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sac-slot-0000002',
      appointment_request_id: schedulingRequest.payload.appointment_request_id,
      slot_start_at: httpSlotStart,
      expires_at: httpSlotExpires,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/accept', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-acc-0000003',
      offer_id: schedulingOffer.payload.offer_id,
      photo: 'confirm.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offer', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/offer?offer_id=sac-slot-missing-offer-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/sacramental-scheduling/accept?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sac-acc-0000004',
      offer_id: schedulingOffer.payload.offer_id
    }
  })).response.status, 404);
  const vacantTribunalCases = await call(env, '/api/app/tribunal/cases', {token: buyer.token});
  assert.equal(vacantTribunalCases.response.status, 200);
  assert.equal(vacantTribunalCases.payload.state, 'empty');
  assert.equal(vacantTribunalCases.payload.canonical_outcome, false);
  assert.equal((await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-case-0000001',
      tribunal_id: 'tribunal-http-000001',
      public_ref: 'CASE-HTTP-0000001',
      case_type: 'NULLITY',
      disclosure_label: 'Intake received'
    }
  })).response.status, 403);
  const tribunalCase = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-case-0000001',
      tribunal_id: 'tribunal-http-000001',
      public_ref: 'CASE-HTTP-0000001',
      case_type: 'NULLITY',
      disclosure_label: 'Intake received'
    }
  });
  assert.equal(tribunalCase.response.status, 201);
  assert.equal(tribunalCase.payload.status, 'OPEN');
  assert.equal((await call(
    env,
    `/api/app/tribunal/case?case_id=${tribunalCase.payload.case_id}`,
    {token: buyer.token}
  )).response.status, 404);
  const replayedTribunalCase = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-case-0000001',
      tribunal_id: 'tribunal-http-000001',
      public_ref: 'CASE-HTTP-0000001',
      case_type: 'NULLITY',
      disclosure_label: 'Intake received'
    }
  });
  assert.equal(replayedTribunalCase.response.status, 200);
  assert.equal(replayedTribunalCase.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-case-0000003',
      tribunal_id: 'tribunal-http-000001',
      public_ref: 'CASE-HTTP-0000001',
      case_type: 'NULLITY',
      disclosure_label: 'Duplicate reference'
    }
  })).response.status, 409);
  const tribunalBuyerSubject = sqlite.prepare(
    "SELECT account_subject FROM member_accounts WHERE handle='http-ctr-buyer'"
  ).get().account_subject;
  const tribunalGrant = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-grn-00000001',
      case_id: tribunalCase.payload.case_id,
      grantee_subject: tribunalBuyerSubject,
      role: 'PARTY'
    }
  });
  assert.equal(tribunalGrant.response.status, 201);
  assert.equal(tribunalGrant.payload.status, 'ACTIVE');
  const tribunalGrantDetail = await call(
    env,
    `/api/app/tribunal/grant?grant_id=${tribunalGrant.payload.grant_id}`,
    {token: buyer.token}
  );
  assert.equal(tribunalGrantDetail.response.status, 200);
  assert.equal(tribunalGrantDetail.payload.role, 'PARTY');
  const replayedTribunalGrant = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-grn-00000001',
      case_id: tribunalCase.payload.case_id,
      grantee_subject: tribunalBuyerSubject,
      role: 'PARTY'
    }
  });
  assert.equal(replayedTribunalGrant.response.status, 200);
  assert.equal(replayedTribunalGrant.payload.idempotent, true);
  const tribunalCaseDetail = await call(
    env,
    `/api/app/tribunal/case?case_id=${tribunalCase.payload.case_id}`,
    {token: buyer.token}
  );
  assert.equal(tribunalCaseDetail.response.status, 200);
  assert.equal(tribunalCaseDetail.payload.procedural_status, 'INTAKE');
  assert.equal(tribunalCaseDetail.payload.internal_notes_exposed, false);
  const listedTribunalCases = await call(env, '/api/app/tribunal/cases', {token: buyer.token});
  assert.equal(listedTribunalCases.payload.state, 'ready');
  assert.equal((await call(
    env,
    `/api/app/tribunal/case?case_id=${tribunalCase.payload.case_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/tribunal/case', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/tribunal/case?case_id=tri-case-missing-case-000002', {token: buyer.token})).response.status, 404);
  const vacantTribunalDocuments = await call(env, '/api/app/tribunal/documents', {token: buyer.token});
  assert.equal(vacantTribunalDocuments.response.status, 200);
  assert.equal(vacantTribunalDocuments.payload.state, 'empty');
  const tribunalChecksum = 'c'.repeat(64);
  const tribunalDocument = await call(env, '/api/app/tribunal/documents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-doc-00000001',
      case_id: tribunalCase.payload.case_id,
      document_type: 'PETITION',
      file_name: 'petition-http.txt',
      content_checksum: tribunalChecksum,
      version_label: 'v1'
    }
  });
  assert.equal(tribunalDocument.response.status, 201);
  assert.equal(tribunalDocument.payload.status, 'RECEIVED');
  assert.equal(tribunalDocument.payload.scan_status, 'QUEUED');
  assert.equal(tribunalDocument.payload.file_uploaded, false);
  const tribunalDocumentDetail = await call(
    env,
    `/api/app/tribunal/document?document_id=${tribunalDocument.payload.document_id}`,
    {token: buyer.token}
  );
  assert.equal(tribunalDocumentDetail.response.status, 200);
  assert.equal(tribunalDocumentDetail.payload.file_name, 'petition-http.txt');
  assert.equal('file_name' in (await call(env, '/api/app/tribunal/documents', {token: buyer.token})).payload.items[0], false);
  const replayedTribunalDocument = await call(env, '/api/app/tribunal/documents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-doc-00000001',
      case_id: tribunalCase.payload.case_id,
      document_type: 'PETITION',
      file_name: 'petition-http.txt',
      content_checksum: tribunalChecksum,
      version_label: 'v1'
    }
  });
  assert.equal(replayedTribunalDocument.response.status, 200);
  assert.equal(replayedTribunalDocument.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/tribunal/documents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-doc-00000002',
      case_id: tribunalCase.payload.case_id,
      document_type: 'PETITION',
      file_name: 'petition-http.txt',
      content_checksum: tribunalChecksum,
      version_label: 'v1',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/tribunal/documents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-doc-00000003',
      case_id: tribunalCase.payload.case_id,
      document_type: 'PETITION',
      file_name: 'petition-http.txt',
      content_checksum: tribunalChecksum,
      version_label: 'v1',
      photo: 'petition.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/tribunal/document', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/tribunal/document?document_id=tri-doc-missing-document-0002', {token: buyer.token})).response.status, 404);
  const vacantTribunalEvents = await call(env, '/api/app/tribunal/events', {token: buyer.token});
  assert.equal(vacantTribunalEvents.response.status, 200);
  assert.equal(vacantTribunalEvents.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-evt-00000001',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Case pending tribunal review'
    }
  })).response.status, 403);
  const tribunalEvent = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-evt-00000001',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Case pending tribunal review'
    }
  });
  assert.equal(tribunalEvent.response.status, 201);
  assert.equal(tribunalEvent.payload.notification_status, 'QUEUED');
  assert.equal(tribunalEvent.payload.live_email, false);
  const tribunalEventDetail = await call(
    env,
    `/api/app/tribunal/event?event_id=${tribunalEvent.payload.event_id}`,
    {token: buyer.token}
  );
  assert.equal(tribunalEventDetail.response.status, 200);
  assert.equal(tribunalEventDetail.payload.procedural_status, 'PENDING');
  const listedTribunalEvents = await call(env, '/api/app/tribunal/events', {token: buyer.token});
  assert.equal(listedTribunalEvents.payload.state, 'ready');
  const replayedTribunalEvent = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-evt-00000001',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Case pending tribunal review'
    }
  });
  assert.equal(replayedTribunalEvent.response.status, 200);
  assert.equal(replayedTribunalEvent.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-evt-00000002',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-evt-00000003',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Photos are refused.',
      photo: 'notice.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/tribunal/event', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/tribunal/event?event_id=tri-evt-missing-event-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/tribunal/events?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-tri-evt-00000004',
      case_id: tribunalCase.payload.case_id,
      procedural_status: 'PENDING',
      disclosure_label: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/tribunal/documents?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-tri-doc-00000004',
      case_id: tribunalCase.payload.case_id,
      document_type: 'PETITION',
      file_name: 'petition-http.txt',
      content_checksum: tribunalChecksum,
      version_label: 'v1'
    }
  })).response.status, 404);
  const vacantTranslationSources = await call(env, '/api/app/translation/sources', {token: buyer.token});
  assert.equal(vacantTranslationSources.response.status, 200);
  assert.equal(vacantTranslationSources.payload.state, 'empty');
  assert.equal(vacantTranslationSources.payload.can_publish, false);
  assert.equal(vacantTranslationSources.payload.machine_approved, false);
  assert.equal((await call(env, '/api/app/translation/sources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-src-00000001',
      public_slug: 'demo-encyclical-http',
      title: 'HTTP encyclical',
      source_language: 'la',
      rights_status: 'CLEARED',
      content_checksum: 'e'.repeat(64)
    }
  })).response.status, 403);
  const translationChecksum = 'e'.repeat(64);
  const translationSource = await call(env, '/api/app/translation/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-src-00000001',
      public_slug: 'demo-encyclical-http',
      title: 'HTTP encyclical',
      source_language: 'la',
      rights_status: 'CLEARED',
      content_checksum: translationChecksum
    }
  });
  assert.equal(translationSource.response.status, 201);
  assert.equal(translationSource.payload.status, 'READY');
  assert.equal(translationSource.payload.file_uploaded, false);
  assert.equal(translationSource.payload.live_storage, false);
  const translationSourceDetail = await call(
    env,
    `/api/app/translation/source?source_document_id=${translationSource.payload.source_document_id}`,
    {token: buyer.token}
  );
  assert.equal(translationSourceDetail.response.status, 200);
  assert.equal(translationSourceDetail.payload.title, 'HTTP encyclical');
  const replayedTranslationSource = await call(env, '/api/app/translation/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-src-00000001',
      public_slug: 'demo-encyclical-http',
      title: 'HTTP encyclical',
      source_language: 'la',
      rights_status: 'CLEARED',
      content_checksum: translationChecksum
    }
  });
  assert.equal(replayedTranslationSource.response.status, 200);
  assert.equal(replayedTranslationSource.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/translation/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-src-00000003',
      public_slug: 'demo-encyclical-http',
      title: 'Duplicate encyclical',
      source_language: 'la',
      rights_status: 'CLEARED',
      content_checksum: translationChecksum
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/translation/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-src-00000004',
      public_slug: 'demo-encyclical-photo',
      title: 'Photo encyclical',
      source_language: 'la',
      rights_status: 'CLEARED',
      content_checksum: translationChecksum,
      photo: 'source.png'
    }
  })).response.status, 400);
  assert.equal((await call(
    env,
    `/api/app/translation/source?source_document_id=${translationSource.payload.source_document_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/translation/source', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/source?source_document_id=trn-src-missing-source-00002', {token: buyer.token})).response.status, 404);
  const vacantTranslationProjects = await call(env, '/api/app/translation/projects', {token: buyer.token});
  assert.equal(vacantTranslationProjects.response.status, 200);
  assert.equal(vacantTranslationProjects.payload.state, 'empty');
  const translationProject = await call(env, '/api/app/translation/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-prj-00000001',
      source_document_id: translationSource.payload.source_document_id,
      target_language: 'en',
      title: 'HTTP translation',
      expected_source_checksum: translationChecksum,
      segments: [{source_text: 'Caritas Christi urget nos.', target_text: 'The love of Christ urges us.'}]
    }
  });
  assert.equal(translationProject.response.status, 201);
  assert.equal(translationProject.payload.status, 'OPEN');
  assert.equal(translationProject.payload.machine_approved, false);
  assert.equal(translationProject.payload.autonomous_theology, false);
  assert.equal(translationProject.payload.segments.length, 1);
  const translationProjectDetail = await call(
    env,
    `/api/app/translation/project?project_id=${translationProject.payload.project_id}`,
    {token: buyer.token}
  );
  assert.equal(translationProjectDetail.response.status, 200);
  assert.equal(translationProjectDetail.payload.segments.length, 1);
  const translationSegmentDetail = await call(
    env,
    `/api/app/translation/segment?segment_id=${translationProject.payload.segments[0].segment_id}`,
    {token: buyer.token}
  );
  assert.equal(translationSegmentDetail.response.status, 200);
  assert.equal(translationSegmentDetail.payload.source_text, 'Caritas Christi urget nos.');
  const replayedTranslationProject = await call(env, '/api/app/translation/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-prj-00000001',
      source_document_id: translationSource.payload.source_document_id,
      target_language: 'en',
      title: 'HTTP translation',
      expected_source_checksum: translationChecksum,
      segments: [{source_text: 'Caritas Christi urget nos.', target_text: 'The love of Christ urges us.'}]
    }
  });
  assert.equal(replayedTranslationProject.response.status, 200);
  assert.equal(replayedTranslationProject.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/translation/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-prj-00000002',
      source_document_id: translationSource.payload.source_document_id,
      target_language: 'en',
      title: 'Hebrew storefront is refused.',
      expected_source_checksum: translationChecksum,
      segments: [{source_text: 'Caritas Christi urget nos.'}],
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/translation/project', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/project?project_id=trn-prj-missing-project-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/translation/segment', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/segment?segment_id=trn-seg-missing-segment-0002', {token: buyer.token})).response.status, 404);
  const vacantTranslationTerms = await call(env, '/api/app/translation/terms', {token: buyer.token});
  assert.equal(vacantTranslationTerms.response.status, 200);
  assert.equal(vacantTranslationTerms.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/translation/terms', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-trm-00000002',
      source_term: 'caritas',
      target_term: 'charity',
      termbase_version: 'tb-v1-http',
      context_note: 'Buyer cannot approve terminology.',
      risk_level: 'LOW',
      resolved: true
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/translation/terms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-trm-00000003',
      source_term: 'caritas',
      target_term: 'charity',
      termbase_version: 'tb-v1-http',
      context_note: 'Unresolved high-risk terminology.',
      risk_level: 'HIGH'
    }
  })).response.status, 409);
  const translationTerm = await call(env, '/api/app/translation/terms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-trm-00000001',
      source_term: 'caritas',
      target_term: 'charity',
      termbase_version: 'tb-v1-http',
      context_note: 'Approved Catholic term.',
      risk_level: 'LOW',
      resolved: true
    }
  });
  assert.equal(translationTerm.response.status, 201);
  assert.equal(translationTerm.payload.status, 'APPROVED');
  assert.equal(translationTerm.payload.machine_approved, false);
  const translationTermDetail = await call(
    env,
    `/api/app/translation/term?terminology_entry_id=${translationTerm.payload.terminology_entry_id}`,
    {token: buyer.token}
  );
  assert.equal(translationTermDetail.response.status, 200);
  assert.equal(translationTermDetail.payload.source_term, 'caritas');
  const listedTranslationTerms = await call(env, '/api/app/translation/terms', {token: buyer.token});
  assert.equal(listedTranslationTerms.payload.state, 'ready');
  const replayedTranslationTerm = await call(env, '/api/app/translation/terms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-trm-00000001',
      source_term: 'caritas',
      target_term: 'charity',
      termbase_version: 'tb-v1-http',
      context_note: 'Approved Catholic term.',
      risk_level: 'LOW',
      resolved: true
    }
  });
  assert.equal(replayedTranslationTerm.response.status, 200);
  assert.equal(replayedTranslationTerm.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/translation/term', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/term?terminology_entry_id=trn-trm-missing-term-00000002', {token: buyer.token})).response.status, 404);
  const vacantTranslationIssues = await call(env, '/api/app/translation/issues', {token: buyer.token});
  assert.equal(vacantTranslationIssues.response.status, 200);
  assert.equal(vacantTranslationIssues.payload.state, 'empty');
  const translationIssue = await call(env, '/api/app/translation/issues', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-iss-00000001',
      project_id: translationProject.payload.project_id,
      segment_id: translationProject.payload.segments[0].segment_id,
      issue_type: 'THEOLOGICAL_RISK',
      summary: 'The target omits the Christological force of urget.',
      risk_level: 'HIGH'
    }
  });
  assert.equal(translationIssue.response.status, 201);
  assert.equal(translationIssue.payload.status, 'OPEN');
  assert.equal(translationIssue.payload.project_status, 'BLOCKED');
  assert.equal(translationIssue.payload.machine_approved, false);
  const translationIssueDetail = await call(
    env,
    `/api/app/translation/issue?issue_id=${translationIssue.payload.issue_id}`,
    {token: buyer.token}
  );
  assert.equal(translationIssueDetail.response.status, 200);
  assert.equal(translationIssueDetail.payload.summary, 'The target omits the Christological force of urget.');
  assert.equal('summary' in (await call(env, '/api/app/translation/issues', {token: buyer.token})).payload.items[0], false);
  const replayedTranslationIssue = await call(env, '/api/app/translation/issues', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-iss-00000001',
      project_id: translationProject.payload.project_id,
      segment_id: translationProject.payload.segments[0].segment_id,
      issue_type: 'THEOLOGICAL_RISK',
      summary: 'The target omits the Christological force of urget.',
      risk_level: 'HIGH'
    }
  });
  assert.equal(replayedTranslationIssue.response.status, 200);
  assert.equal(replayedTranslationIssue.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/translation/resolve', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-res-00000001',
      issue_id: translationIssue.payload.issue_id
    }
  })).response.status, 403);
  const resolvedTranslationIssue = await call(env, '/api/app/translation/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-trn-res-00000001',
      issue_id: translationIssue.payload.issue_id
    }
  });
  assert.equal(resolvedTranslationIssue.response.status, 201);
  assert.equal(resolvedTranslationIssue.payload.status, 'RESOLVED');
  assert.equal(resolvedTranslationIssue.payload.machine_approved, false);
  const resolvedTranslationIssueDetail = await call(
    env,
    `/api/app/translation/issue?issue_id=${translationIssue.payload.issue_id}`,
    {token: buyer.token}
  );
  assert.equal(resolvedTranslationIssueDetail.payload.status, 'RESOLVED');
  assert.equal((await call(env, '/api/app/translation/issues', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-iss-00000002',
      project_id: translationProject.payload.project_id,
      segment_id: translationProject.payload.segments[0].segment_id,
      issue_type: 'THEOLOGICAL_RISK',
      summary: 'Hebrew storefront is refused.',
      risk_level: 'HIGH',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/translation/issues', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-iss-00000003',
      project_id: translationProject.payload.project_id,
      segment_id: translationProject.payload.segments[0].segment_id,
      issue_type: 'THEOLOGICAL_RISK',
      summary: 'Photos are refused.',
      risk_level: 'HIGH',
      photo: 'issue.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/issue', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/translation/issue?issue_id=trn-iss-missing-issue-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/translation/projects?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-prj-00000004',
      source_document_id: translationSource.payload.source_document_id,
      target_language: 'en',
      title: 'Extra query is refused.',
      expected_source_checksum: translationChecksum,
      segments: [{source_text: 'Caritas Christi urget nos.'}]
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/translation/issues?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-trn-iss-00000004',
      project_id: translationProject.payload.project_id,
      segment_id: translationProject.payload.segments[0].segment_id,
      issue_type: 'THEOLOGICAL_RISK',
      summary: 'Extra query is refused.',
      risk_level: 'HIGH'
    }
  })).response.status, 404);
  const vacantHealthProjects = await call(env, '/api/app/healthcare-ethics/projects', {token: buyer.token});
  assert.equal(vacantHealthProjects.response.status, 200);
  assert.equal(vacantHealthProjects.payload.state, 'empty');
  assert.equal(vacantHealthProjects.payload.clinical_advice, false);
  assert.equal((await call(env, '/api/app/healthcare-ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-prj-00000002',
      title: 'Clinical ask',
      question_summary: 'Please diagnose and prescribe dosage for my patient named Jane.'
    }
  })).response.status, 400);
  const healthProject = await call(env, '/api/app/healthcare-ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-prj-00000001',
      title: 'HTTP end-of-life ethics',
      question_summary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
    }
  });
  assert.equal(healthProject.response.status, 201);
  assert.equal(healthProject.payload.status, 'OPEN');
  assert.equal(healthProject.payload.deidentified, true);
  assert.equal(healthProject.payload.clinical_advice, false);
  const healthProjectDetail = await call(
    env,
    `/api/app/healthcare-ethics/project?project_id=${healthProject.payload.project_id}`,
    {token: buyer.token}
  );
  assert.equal(healthProjectDetail.response.status, 200);
  assert.equal(healthProjectDetail.payload.question_summary.includes('ordinary versus extraordinary'), true);
  assert.equal('question_summary' in (await call(env, '/api/app/healthcare-ethics/projects', {token: buyer.token})).payload.items[0], false);
  const replayedHealthProject = await call(env, '/api/app/healthcare-ethics/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-prj-00000001',
      title: 'HTTP end-of-life ethics',
      question_summary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
    }
  });
  assert.equal(replayedHealthProject.response.status, 200);
  assert.equal(replayedHealthProject.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/healthcare-ethics/project?project_id=${healthProject.payload.project_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/healthcare-ethics/project', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/healthcare-ethics/project?project_id=hlth-prj-missing-project-0002', {token: buyer.token})).response.status, 404);
  const vacantHealthDirectives = await call(env, '/api/app/healthcare-ethics/directives', {token: buyer.token});
  assert.equal(vacantHealthDirectives.response.status, 200);
  assert.equal(vacantHealthDirectives.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/healthcare-ethics/directives', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-dir-00000001',
      public_slug: 'erds-demo-http',
      title: 'Ethical and Religious Directives HTTP',
      issuer_label: 'HTTP issuer',
      jurisdiction_code: 'US',
      edition_label: 'HTTP edition',
      effective_from: Math.floor(Date.now() / 1000) - 1000,
      content_checksum: '9'.repeat(64)
    }
  })).response.status, 403);
  const healthChecksum = '9'.repeat(64);
  const healthFrom = Math.floor(Date.now() / 1000) - 1000;
  const healthDirective = await call(env, '/api/app/healthcare-ethics/directives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hlth-dir-00000001',
      public_slug: 'erds-demo-http',
      title: 'Ethical and Religious Directives HTTP',
      issuer_label: 'HTTP issuer',
      jurisdiction_code: 'US',
      edition_label: 'HTTP edition',
      effective_from: healthFrom,
      content_checksum: healthChecksum
    }
  });
  assert.equal(healthDirective.response.status, 201);
  assert.equal(healthDirective.payload.status, 'PUBLISHED');
  assert.equal(healthDirective.payload.file_uploaded, false);
  const healthDirectiveDetail = await call(
    env,
    `/api/app/healthcare-ethics/directive?directive_id=${healthDirective.payload.directive_id}`,
    {token: buyer.token}
  );
  assert.equal(healthDirectiveDetail.response.status, 200);
  assert.equal(healthDirectiveDetail.payload.issuer_label, 'HTTP issuer');
  const replayedHealthDirective = await call(env, '/api/app/healthcare-ethics/directives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hlth-dir-00000001',
      public_slug: 'erds-demo-http',
      title: 'Ethical and Religious Directives HTTP',
      issuer_label: 'HTTP issuer',
      jurisdiction_code: 'US',
      edition_label: 'HTTP edition',
      effective_from: healthFrom,
      content_checksum: healthChecksum
    }
  });
  assert.equal(replayedHealthDirective.response.status, 200);
  assert.equal(replayedHealthDirective.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/healthcare-ethics/directives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hlth-dir-00000003',
      public_slug: 'erds-demo-http',
      title: 'Duplicate directive',
      issuer_label: 'HTTP issuer',
      jurisdiction_code: 'US',
      edition_label: 'HTTP edition',
      effective_from: healthFrom,
      content_checksum: healthChecksum
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/healthcare-ethics/directives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hlth-dir-00000004',
      public_slug: 'erds-demo-photo',
      title: 'Photo directive',
      issuer_label: 'HTTP issuer',
      jurisdiction_code: 'US',
      edition_label: 'HTTP edition',
      effective_from: healthFrom,
      content_checksum: healthChecksum,
      photo: 'directive.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/healthcare-ethics/directive', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/healthcare-ethics/directive?directive_id=hlth-dir-missing-directive-02', {token: buyer.token})).response.status, 404);
  const vacantHealthFindings = await call(env, '/api/app/healthcare-ethics/findings', {token: buyer.token});
  assert.equal(vacantHealthFindings.response.status, 200);
  assert.equal(vacantHealthFindings.payload.state, 'empty');
  const healthFinding = await call(env, '/api/app/healthcare-ethics/findings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000001',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §1',
      finding_summary: 'Ordinary and extraordinary means distinction requires contextual pastoral reading.',
      uncertainty_note: 'Jurisdiction and case facts were not assessed.',
      unresolved_review: true
    }
  });
  assert.equal(healthFinding.response.status, 201);
  assert.equal(healthFinding.payload.status, 'BLOCKED');
  assert.equal(healthFinding.payload.publication_allowed, false);
  assert.equal(healthFinding.payload.diagnosis_or_treatment, false);
  const healthFindingDetail = await call(
    env,
    `/api/app/healthcare-ethics/finding?finding_id=${healthFinding.payload.finding_id}`,
    {token: buyer.token}
  );
  assert.equal(healthFindingDetail.response.status, 200);
  assert.equal(healthFindingDetail.payload.finding_summary.includes('Ordinary and extraordinary'), true);
  assert.equal('finding_summary' in (await call(env, '/api/app/healthcare-ethics/findings', {token: buyer.token})).payload.items[0], false);
  const replayedHealthFinding = await call(env, '/api/app/healthcare-ethics/findings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000001',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §1',
      finding_summary: 'Ordinary and extraordinary means distinction requires contextual pastoral reading.',
      uncertainty_note: 'Jurisdiction and case facts were not assessed.',
      unresolved_review: true
    }
  });
  assert.equal(replayedHealthFinding.response.status, 200);
  assert.equal(replayedHealthFinding.payload.idempotent, true);
  const recordedHealthFinding = await call(env, '/api/app/healthcare-ethics/findings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000002',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §2',
      finding_summary: 'Cited directive supports general education without a clinical verdict.',
      uncertainty_note: 'Not a substitute for local ethics committee review.',
      unresolved_review: false
    }
  });
  assert.equal(recordedHealthFinding.response.status, 201);
  assert.equal(recordedHealthFinding.payload.status, 'RECORDED');
  assert.equal((await call(env, '/api/app/healthcare-ethics/findings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000003',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §3',
      finding_summary: 'Hebrew storefront is refused.',
      uncertainty_note: 'Not a substitute for local ethics committee review.',
      unresolved_review: false,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/healthcare-ethics/findings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000004',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §4',
      finding_summary: 'Photos are refused.',
      uncertainty_note: 'Not a substitute for local ethics committee review.',
      unresolved_review: false,
      photo: 'finding.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/healthcare-ethics/finding', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/healthcare-ethics/finding?finding_id=hlth-fnd-missing-finding-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/healthcare-ethics/projects?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-prj-00000004',
      title: 'Extra query is refused.',
      question_summary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/healthcare-ethics/findings?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hlth-fnd-00000005',
      project_id: healthProject.payload.project_id,
      directive_id: healthDirective.payload.directive_id,
      teaching_citation: 'ERDs HTTP §5',
      finding_summary: 'Extra query is refused.',
      uncertainty_note: 'Not a substitute for local ethics committee review.',
      unresolved_review: false
    }
  })).response.status, 404);
  const vacantOciaTopics = await call(env, '/api/app/ocia/topics', {token: buyer.token});
  assert.equal(vacantOciaTopics.response.status, 200);
  assert.equal(vacantOciaTopics.payload.state, 'empty');
  assert.equal(vacantOciaTopics.payload.account_required, false);
  assert.equal((await call(env, '/api/app/ocia/topics', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-top-00000001',
      public_slug: 'what-is-the-mass-http',
      title: 'What is the Mass?',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sources_summary: 'Catechism excerpts for local testing.',
      accessibility_formats: 'text, large-text'
    }
  })).response.status, 403);
  const ociaTopic = await call(env, '/api/app/ocia/topics', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-top-00000001',
      public_slug: 'what-is-the-mass-http',
      title: 'What is the Mass?',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sources_summary: 'Catechism excerpts for local testing.',
      accessibility_formats: 'text, large-text'
    }
  });
  assert.equal(ociaTopic.response.status, 201);
  assert.equal(ociaTopic.payload.status, 'PUBLISHED');
  assert.equal(ociaTopic.payload.faith_inference, false);
  const ociaTopicDetail = await call(
    env,
    `/api/app/ocia/topic?topic_id=${ociaTopic.payload.topic_id}`,
    {token: buyer.token}
  );
  assert.equal(ociaTopicDetail.response.status, 200);
  assert.equal(ociaTopicDetail.payload.title, 'What is the Mass?');
  const replayedOciaTopic = await call(env, '/api/app/ocia/topics', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-top-00000001',
      public_slug: 'what-is-the-mass-http',
      title: 'What is the Mass?',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sources_summary: 'Catechism excerpts for local testing.',
      accessibility_formats: 'text, large-text'
    }
  });
  assert.equal(replayedOciaTopic.response.status, 200);
  assert.equal(replayedOciaTopic.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ocia/topics', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-top-00000003',
      public_slug: 'what-is-the-mass-http',
      title: 'Duplicate topic',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sources_summary: 'Catechism excerpts for local testing.',
      accessibility_formats: 'text, large-text'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/ocia/topics', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-top-00000004',
      public_slug: 'what-is-the-mass-photo',
      title: 'Photo topic',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sources_summary: 'Catechism excerpts for local testing.',
      accessibility_formats: 'text, large-text',
      photo: 'topic.png'
    }
  })).response.status, 400);
  assert.equal((await call(
    env,
    `/api/app/ocia/topic?topic_id=${ociaTopic.payload.topic_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/ocia/topic', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ocia/topic?topic_id=ocia-top-missing-topic-000002', {token: buyer.token})).response.status, 404);
  const vacantOciaPrograms = await call(env, '/api/app/ocia/programs', {token: buyer.token});
  assert.equal(vacantOciaPrograms.response.status, 200);
  assert.equal(vacantOciaPrograms.payload.state, 'empty');
  assert.equal(vacantOciaPrograms.payload.location_retained, false);
  assert.equal((await call(env, '/api/app/ocia/programs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-prg-00000001',
      public_slug: 'demo-parish-ocia-http',
      parish_label: 'HTTP Parish',
      region_code: 'NY',
      schedule_summary: 'Tuesday evenings',
      accessibility_summary: 'Wheelchair accessible hall',
      contact_summary: 'Coordinator contact on file'
    }
  })).response.status, 403);
  const ociaProgram = await call(env, '/api/app/ocia/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-prg-00000001',
      public_slug: 'demo-parish-ocia-http',
      parish_label: 'HTTP Parish',
      region_code: 'NY',
      schedule_summary: 'Tuesday evenings',
      accessibility_summary: 'Wheelchair accessible hall',
      contact_summary: 'Coordinator contact on file'
    }
  });
  assert.equal(ociaProgram.response.status, 201);
  assert.equal(ociaProgram.payload.status, 'PUBLISHED');
  const ociaProgramDetail = await call(
    env,
    `/api/app/ocia/program?program_id=${ociaProgram.payload.program_id}`,
    {token: buyer.token}
  );
  assert.equal(ociaProgramDetail.response.status, 200);
  assert.equal(ociaProgramDetail.payload.parish_label, 'HTTP Parish');
  const replayedOciaProgram = await call(env, '/api/app/ocia/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-prg-00000001',
      public_slug: 'demo-parish-ocia-http',
      parish_label: 'HTTP Parish',
      region_code: 'NY',
      schedule_summary: 'Tuesday evenings',
      accessibility_summary: 'Wheelchair accessible hall',
      contact_summary: 'Coordinator contact on file'
    }
  });
  assert.equal(replayedOciaProgram.response.status, 200);
  assert.equal(replayedOciaProgram.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ocia/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ocia-prg-00000003',
      public_slug: 'demo-parish-ocia-http',
      parish_label: 'Duplicate parish',
      region_code: 'NY',
      schedule_summary: 'Tuesday evenings',
      accessibility_summary: 'Wheelchair accessible hall',
      contact_summary: 'Coordinator contact on file'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/ocia/program', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ocia/program?program_id=ocia-prg-missing-program-0002', {token: buyer.token})).response.status, 404);
  const vacantOciaPlans = await call(env, '/api/app/ocia/plans', {token: buyer.token});
  assert.equal(vacantOciaPlans.response.status, 200);
  assert.equal(vacantOciaPlans.payload.state, 'empty');
  const ociaPlan = await call(env, '/api/app/ocia/plans', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-pln-00000001',
      title: 'HTTP seeker plan',
      language_preference: 'en',
      accessibility_needs: 'Large text preferred',
      interests: [ociaTopic.payload.topic_id]
    }
  });
  assert.equal(ociaPlan.response.status, 201);
  assert.equal(ociaPlan.payload.status, 'ACTIVE');
  assert.equal(ociaPlan.payload.automatic_enrollment, false);
  const ociaPlanDetail = await call(
    env,
    `/api/app/ocia/plan?plan_id=${ociaPlan.payload.plan_id}`,
    {token: buyer.token}
  );
  assert.equal(ociaPlanDetail.response.status, 200);
  assert.equal(ociaPlanDetail.payload.interests.length, 1);
  assert.equal('interests' in (await call(env, '/api/app/ocia/plans', {token: buyer.token})).payload.items[0], false);
  const replayedOciaPlan = await call(env, '/api/app/ocia/plans', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-pln-00000001',
      title: 'HTTP seeker plan',
      language_preference: 'en',
      accessibility_needs: 'Large text preferred',
      interests: [ociaTopic.payload.topic_id]
    }
  });
  assert.equal(replayedOciaPlan.response.status, 200);
  assert.equal(replayedOciaPlan.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ocia/plan', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ocia/plan?plan_id=ocia-pln-missing-plan-0000002', {token: buyer.token})).response.status, 404);
  const vacantOciaInquiries = await call(env, '/api/app/ocia/inquiries', {token: buyer.token});
  assert.equal(vacantOciaInquiries.response.status, 200);
  assert.equal(vacantOciaInquiries.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/ocia/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000002',
      program_id: ociaProgram.payload.program_id,
      consent: false,
      message_summary: 'I would like to learn more.'
    }
  })).response.status, 400);
  const ociaInquiry = await call(env, '/api/app/ocia/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000001',
      program_id: ociaProgram.payload.program_id,
      plan_id: ociaPlan.payload.plan_id,
      consent: true,
      consent_version: 'consent-v1',
      message_summary: 'I would like to learn more about OCIA at this parish.'
    }
  });
  assert.equal(ociaInquiry.response.status, 201);
  assert.equal(ociaInquiry.payload.status, 'SUBMITTED');
  assert.equal(ociaInquiry.payload.automatic_enrollment, false);
  const ociaInquiryDetail = await call(
    env,
    `/api/app/ocia/inquiry?inquiry_id=${ociaInquiry.payload.inquiry_id}`,
    {token: buyer.token}
  );
  assert.equal(ociaInquiryDetail.response.status, 200);
  assert.equal(ociaInquiryDetail.payload.message_summary.includes('learn more about OCIA'), true);
  assert.equal('message_summary' in (await call(env, '/api/app/ocia/inquiries', {token: buyer.token})).payload.items[0], false);
  const replayedOciaInquiry = await call(env, '/api/app/ocia/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000001',
      program_id: ociaProgram.payload.program_id,
      plan_id: ociaPlan.payload.plan_id,
      consent: true,
      consent_version: 'consent-v1',
      message_summary: 'I would like to learn more about OCIA at this parish.'
    }
  });
  assert.equal(replayedOciaInquiry.response.status, 200);
  assert.equal(replayedOciaInquiry.payload.idempotent, true);
  const clearedOciaPlan = await call(env, '/api/app/ocia/plans/clear', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-clr-00000001',
      plan_id: ociaPlan.payload.plan_id
    }
  });
  assert.equal(clearedOciaPlan.response.status, 201);
  assert.equal(clearedOciaPlan.payload.status, 'CLEARED');
  const replayedClearedOciaPlan = await call(env, '/api/app/ocia/plans/clear', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-clr-00000001',
      plan_id: ociaPlan.payload.plan_id
    }
  });
  assert.equal(replayedClearedOciaPlan.response.status, 200);
  assert.equal(replayedClearedOciaPlan.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ocia/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000003',
      program_id: ociaProgram.payload.program_id,
      consent: true,
      message_summary: 'Hebrew storefront is refused.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/ocia/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000004',
      program_id: ociaProgram.payload.program_id,
      consent: true,
      message_summary: 'Photos are refused.',
      photo: 'inquiry.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/ocia/inquiry', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ocia/inquiry?inquiry_id=ocia-inq-missing-inquiry-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/ocia/plans?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-pln-00000004',
      title: 'Extra query is refused.',
      language_preference: 'en',
      accessibility_needs: 'Large text preferred',
      interests: [ociaTopic.payload.topic_id]
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/ocia/inquiries?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ocia-inq-00000005',
      program_id: ociaProgram.payload.program_id,
      consent: true,
      message_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantTriageRequests = await call(env, '/api/app/assistance-triage/requests', {token: buyer.token});
  assert.equal(vacantTriageRequests.response.status, 200);
  assert.equal(vacantTriageRequests.payload.state, 'empty');
  assert.equal(vacantTriageRequests.payload.aid_promised, false);
  assert.equal((await call(env, '/api/app/assistance-triage/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000002',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Immediate danger with a weapon in the home.',
      safe_contact_preference: 'IN_APP after 5pm'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000003',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Need temporary food assistance this week.',
      safe_contact_preference: 'IN_APP after 5pm',
      preferred_contact: 'EMAIL'
    }
  })).response.status, 400);
  const triageRequest = await call(env, '/api/app/assistance-triage/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000001',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Need temporary food assistance this week.',
      safe_contact_preference: 'IN_APP after 5pm',
      preferred_contact: 'IN_APP',
      risk_screen: 'CLEAR'
    }
  });
  assert.equal(triageRequest.response.status, 201);
  assert.equal(triageRequest.payload.status, 'SUBMITTED');
  assert.equal(triageRequest.payload.aid_promised, false);
  const triageRequestDetail = await call(
    env,
    `/api/app/assistance-triage/request?triage_request_id=${triageRequest.payload.triage_request_id}`,
    {token: buyer.token}
  );
  assert.equal(triageRequestDetail.response.status, 200);
  assert.equal(triageRequestDetail.payload.need_summary.includes('food assistance'), true);
  assert.equal('need_summary' in (await call(env, '/api/app/assistance-triage/requests', {token: buyer.token})).payload.items[0], false);
  const replayedTriageRequest = await call(env, '/api/app/assistance-triage/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000001',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Need temporary food assistance this week.',
      safe_contact_preference: 'IN_APP after 5pm',
      preferred_contact: 'IN_APP',
      risk_screen: 'CLEAR'
    }
  });
  assert.equal(replayedTriageRequest.response.status, 200);
  assert.equal(replayedTriageRequest.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/assistance-triage/request', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/request?triage_request_id=triage-req-missing-request-0002', {token: buyer.token})).response.status, 404);
  const vacantTriageMinistries = await call(env, '/api/app/assistance-triage/ministries', {token: buyer.token});
  assert.equal(vacantTriageMinistries.response.status, 200);
  assert.equal(vacantTriageMinistries.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/assistance-triage/ministries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-min-0000001',
      public_slug: 'st-demo-food-pantry-http',
      parish_id: 'parish-triage-http-1',
      display_name: 'HTTP Food Pantry',
      service_area: 'Local parish bounds',
      capacity_note: 'Weekday distribution; capacity limited'
    }
  })).response.status, 403);
  const triageMinistry = await call(env, '/api/app/assistance-triage/ministries', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-min-0000001',
      public_slug: 'st-demo-food-pantry-http',
      parish_id: 'parish-triage-http-1',
      display_name: 'HTTP Food Pantry',
      service_area: 'Local parish bounds',
      capacity_note: 'Weekday distribution; capacity limited'
    }
  });
  assert.equal(triageMinistry.response.status, 201);
  assert.equal(triageMinistry.payload.status, 'PUBLISHED');
  const triageMinistryDetail = await call(
    env,
    `/api/app/assistance-triage/ministry?ministry_id=${triageMinistry.payload.ministry_id}`,
    {token: buyer.token}
  );
  assert.equal(triageMinistryDetail.response.status, 200);
  assert.equal(triageMinistryDetail.payload.display_name, 'HTTP Food Pantry');
  const replayedTriageMinistry = await call(env, '/api/app/assistance-triage/ministries', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-min-0000001',
      public_slug: 'st-demo-food-pantry-http',
      parish_id: 'parish-triage-http-1',
      display_name: 'HTTP Food Pantry',
      service_area: 'Local parish bounds',
      capacity_note: 'Weekday distribution; capacity limited'
    }
  });
  assert.equal(replayedTriageMinistry.response.status, 200);
  assert.equal(replayedTriageMinistry.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/assistance-triage/ministries', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-min-0000003',
      public_slug: 'st-demo-food-pantry-http',
      parish_id: 'parish-triage-http-1',
      display_name: 'Duplicate pantry',
      service_area: 'Local parish bounds',
      capacity_note: 'Weekday distribution; capacity limited'
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/assistance-triage/ministry', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/ministry?ministry_id=triage-min-missing-ministry-002', {token: buyer.token})).response.status, 404);
  const vacantTriageDecisions = await call(env, '/api/app/assistance-triage/decisions', {token: buyer.token});
  assert.equal(vacantTriageDecisions.response.status, 200);
  assert.equal(vacantTriageDecisions.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-dec-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      rationale: 'Human match based on food need and parish pantry capacity.',
      autonomous: false
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-dec-0000002',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      rationale: 'Auto match',
      autonomous: true
    }
  })).response.status, 400);
  const triageDecision = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-dec-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      rationale: 'Human match based on food need and parish pantry capacity.',
      autonomous: false
    }
  });
  assert.equal(triageDecision.response.status, 201);
  assert.equal(triageDecision.payload.status, 'RECORDED');
  assert.equal(triageDecision.payload.autonomous, false);
  const triageDecisionDetail = await call(
    env,
    `/api/app/assistance-triage/decision?decision_id=${triageDecision.payload.decision_id}`,
    {token: ownerToken}
  );
  assert.equal(triageDecisionDetail.response.status, 200);
  assert.equal(triageDecisionDetail.payload.rationale.includes('Human match'), true);
  const replayedTriageDecision = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-dec-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      rationale: 'Human match based on food need and parish pantry capacity.',
      autonomous: false
    }
  });
  assert.equal(replayedTriageDecision.response.status, 200);
  assert.equal(replayedTriageDecision.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/assistance-triage/decision', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/decision?decision_id=triage-dec-missing-decision-002', {token: buyer.token})).response.status, 404);
  const vacantTriageReferrals = await call(env, '/api/app/assistance-triage/referrals', {token: buyer.token});
  assert.equal(vacantTriageReferrals.response.status, 200);
  assert.equal(vacantTriageReferrals.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-ref-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      consent_version: 'consent-v1',
      shared_fields: ['need_summary', 'safe_contact_preference', 'parish_id']
    }
  })).response.status, 403);
  const triageReferral = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-ref-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      consent_version: 'consent-v1',
      shared_fields: ['need_summary', 'safe_contact_preference', 'parish_id']
    }
  });
  assert.equal(triageReferral.response.status, 201);
  assert.equal(triageReferral.payload.status, 'PENDING_CONSENT');
  const triageReferralDetail = await call(
    env,
    `/api/app/assistance-triage/referral?referral_id=${triageReferral.payload.referral_id}`,
    {token: buyer.token}
  );
  assert.equal(triageReferralDetail.response.status, 200);
  assert.equal(triageReferralDetail.payload.shared_fields.need_summary.includes('food assistance'), true);
  assert.equal('shared_fields' in (await call(env, '/api/app/assistance-triage/referrals', {token: buyer.token})).payload.items[0], false);
  const replayedTriageReferral = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-ref-0000001',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      consent_version: 'consent-v1',
      shared_fields: ['need_summary', 'safe_contact_preference', 'parish_id']
    }
  });
  assert.equal(replayedTriageReferral.response.status, 200);
  assert.equal(replayedTriageReferral.payload.idempotent, true);
  const approvedTriageReferral = await call(env, '/api/app/assistance-triage/referrals/decide', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-ok-0000001',
      referral_id: triageReferral.payload.referral_id,
      decision: 'APPROVED'
    }
  });
  assert.equal(approvedTriageReferral.response.status, 201);
  assert.equal(approvedTriageReferral.payload.status, 'APPROVED');
  assert.equal((await call(
    env,
    `/api/app/assistance-triage/request?triage_request_id=${triageRequest.payload.triage_request_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/assistance-triage/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000004',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Photos are refused.',
      safe_contact_preference: 'IN_APP after 5pm',
      photo: 'request.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/referral', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/assistance-triage/referral?referral_id=triage-ref-missing-referral-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/assistance-triage/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-triage-req-0000005',
      parish_id: 'parish-triage-http-1',
      need_summary: 'Extra query is refused.',
      safe_contact_preference: 'IN_APP after 5pm'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/assistance-triage/referrals?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-triage-ref-0000005',
      triage_request_id: triageRequest.payload.triage_request_id,
      ministry_id: triageMinistry.payload.ministry_id,
      consent_version: 'consent-v1',
      shared_fields: ['need_summary']
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/disability-accommodation/profiles', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/disability-accommodation/profiles', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-prf-000000002',
      preferences_summary: 'I was diagnosed with X and need ICD-10 proof waived.',
      consent: true
    }
  })).response.status, 400);
  const accommodateProfile = await call(env, '/api/app/disability-accommodation/profiles', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-prf-000000001',
      preferences_summary: 'Prefer large-print materials and seating near the aisle.',
      barriers_summary: 'Printed bulletins are hard to read.',
      consent: true,
      consent_version: 'consent-v1'
    }
  });
  assert.equal(accommodateProfile.response.status, 201);
  assert.equal(accommodateProfile.payload.diagnosis_captured, false);
  const accommodateProfileDetail = await call(
    env,
    `/api/app/disability-accommodation/profile?profile_id=${accommodateProfile.payload.profile_id}`,
    {token: buyer.token}
  );
  assert.equal(accommodateProfileDetail.response.status, 200);
  assert.equal(accommodateProfileDetail.payload.preferences_summary.includes('large-print'), true);
  assert.equal('preferences_summary' in (await call(env, '/api/app/disability-accommodation/profiles', {token: buyer.token})).payload.items[0], false);
  const replayedAccommodateProfile = await call(env, '/api/app/disability-accommodation/profiles', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-prf-000000001',
      preferences_summary: 'Prefer large-print materials and seating near the aisle.',
      barriers_summary: 'Printed bulletins are hard to read.',
      consent: true,
      consent_version: 'consent-v1'
    }
  });
  assert.equal(replayedAccommodateProfile.response.status, 200);
  assert.equal(replayedAccommodateProfile.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/disability-accommodation/profile', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/disability-accommodation/profile?profile_id=acc-prf-missing-profile-00002', {token: buyer.token})).response.status, 404);
  const accommodateRequest = await call(env, '/api/app/disability-accommodation/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-000000001',
      profile_id: accommodateProfile.payload.profile_id,
      org_id: 'parish-acc-http-01',
      request_summary: 'Request large-print worship aids for Sunday Mass.'
    }
  });
  assert.equal(accommodateRequest.response.status, 201);
  assert.equal(accommodateRequest.payload.status, 'SUBMITTED');
  const accommodateRequestDetail = await call(
    env,
    `/api/app/disability-accommodation/request?accommodation_request_id=${accommodateRequest.payload.accommodation_request_id}`,
    {token: buyer.token}
  );
  assert.equal(accommodateRequestDetail.response.status, 200);
  assert.equal(accommodateRequestDetail.payload.request_summary.includes('large-print'), true);
  assert.equal('request_summary' in (await call(env, '/api/app/disability-accommodation/requests', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-pln-000000002',
      accommodation_request_id: accommodateRequest.payload.accommodation_request_id,
      decision: 'APPROVED',
      reason_summary: 'Coordinator approved large-print aids.',
      timeline_summary: 'Available next Sunday',
      autonomous: false
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-pln-000000003',
      accommodation_request_id: accommodateRequest.payload.accommodation_request_id,
      decision: 'APPROVED',
      reason_summary: 'Automated approval',
      timeline_summary: 'Immediate',
      autonomous: true
    }
  })).response.status, 400);
  const accommodatePlan = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-pln-000000001',
      accommodation_request_id: accommodateRequest.payload.accommodation_request_id,
      decision: 'APPROVED',
      reason_summary: 'Coordinator approved large-print aids.',
      timeline_summary: 'Available next Sunday',
      autonomous: false
    }
  });
  assert.equal(accommodatePlan.response.status, 201);
  assert.equal(accommodatePlan.payload.autonomous, false);
  const accommodatePlanDetail = await call(
    env,
    `/api/app/disability-accommodation/plan?plan_id=${accommodatePlan.payload.plan_id}`,
    {token: buyer.token}
  );
  assert.equal(accommodatePlanDetail.response.status, 200);
  assert.equal(accommodatePlanDetail.payload.reason_summary.includes('Coordinator approved'), true);
  assert.equal('reason_summary' in (await call(env, '/api/app/disability-accommodation/plans', {token: buyer.token})).payload.items[0], false);
  const replayedAccommodatePlan = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-pln-000000001',
      accommodation_request_id: accommodateRequest.payload.accommodation_request_id,
      decision: 'APPROVED',
      reason_summary: 'Coordinator approved large-print aids.',
      timeline_summary: 'Available next Sunday',
      autonomous: false
    }
  });
  assert.equal(replayedAccommodatePlan.response.status, 200);
  assert.equal(replayedAccommodatePlan.payload.idempotent, true);
  const appealedAccommodate = await call(env, '/api/app/disability-accommodation/appeals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-apl-000000001',
      accommodation_request_id: accommodateRequest.payload.accommodation_request_id,
      reason_summary: 'Also need electronic copy for a screen reader.'
    }
  });
  assert.equal(appealedAccommodate.response.status, 201);
  assert.equal(appealedAccommodate.payload.status, 'APPEALED');
  assert.equal((await call(env, '/api/app/disability-accommodation/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-res-000000002',
      public_slug: 'mass-guide-large-print-http',
      title: 'Mass guide large print',
      topic_label: 'Liturgy',
      format_label: 'large-print',
      accessibility_metadata: '18pt serif, high contrast',
      version_label: 'v1',
      rights_status: 'CLEARED'
    }
  })).response.status, 403);
  const accommodateResource = await call(env, '/api/app/disability-accommodation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-res-000000001',
      public_slug: 'mass-guide-large-print-http',
      title: 'Mass guide large print',
      topic_label: 'Liturgy',
      format_label: 'large-print',
      accessibility_metadata: '18pt serif, high contrast',
      version_label: 'v1',
      rights_status: 'CLEARED'
    }
  });
  assert.equal(accommodateResource.response.status, 201);
  const accommodateResourceDetail = await call(
    env,
    `/api/app/disability-accommodation/resource?resource_id=${accommodateResource.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(accommodateResourceDetail.response.status, 200);
  assert.equal(accommodateResourceDetail.payload.title.includes('Mass guide'), true);
  assert.equal((await call(env, '/api/app/disability-accommodation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-acc-res-000000004',
      public_slug: 'mass-guide-large-print-http',
      title: 'Mass guide large print copy',
      topic_label: 'Liturgy',
      format_label: 'large-print',
      accessibility_metadata: '18pt serif, high contrast',
      version_label: 'v1',
      rights_status: 'CLEARED'
    }
  })).response.status, 409);
  assert.equal((await call(
    env,
    `/api/app/disability-accommodation/profile?profile_id=${accommodateProfile.payload.profile_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/disability-accommodation/profiles', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-prf-000000005',
      preferences_summary: 'Photos are refused.',
      consent: true,
      photo: 'profile.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/disability-accommodation/resource', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/disability-accommodation/resource?resource_id=acc-res-missing-resource-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/disability-accommodation/profiles?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-prf-000000006',
      preferences_summary: 'Extra query is refused.',
      consent: true
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/disability-accommodation/requests?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-acc-req-000000005',
      profile_id: accommodateProfile.payload.profile_id,
      org_id: 'parish-acc-http-01',
      request_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/financial-integrity/funds', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/financial-integrity/funds', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fin-fnd-000000002',
      org_id: 'parish-fin-http-01',
      public_slug: 'building-fund-http',
      title: 'Building fund',
      restriction_version: 'rest-v1',
      restriction_summary: 'Capital improvements only.'
    }
  })).response.status, 403);
  const financeFund = await call(env, '/api/app/financial-integrity/funds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-fnd-000000001',
      org_id: 'parish-fin-http-01',
      public_slug: 'building-fund-http',
      title: 'Building fund',
      restriction_version: 'rest-v1',
      restriction_summary: 'Capital improvements only.'
    }
  });
  assert.equal(financeFund.response.status, 201);
  assert.equal(financeFund.payload.silent_move_allowed, false);
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/financial-integrity/fund/activity', {token: ownerToken})).response.status, 400);
  assert.equal((await call(
    env,
    '/api/app/financial-integrity/fund/activity?fund_id=fin-fnd-missing-fund-0000002',
    {token: ownerToken}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}&foo=1`,
    {token: ownerToken}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}&storefront_key=HEBREW_JEWISH`,
    {token: ownerToken}
  )).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}&payment_executed=true`,
    {token: ownerToken}
  )).response.status, 400);
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}&photo=1`,
    {token: ownerToken}
  )).response.status, 400);
  const designatedFundActivity = await call(
    env,
    `/api/app/financial-integrity/fund/activity?fund_id=${financeFund.payload.fund_id}`,
    {token: ownerToken}
  );
  assert.equal(designatedFundActivity.response.status, 200);
  assert.equal(designatedFundActivity.payload.fund_id, financeFund.payload.fund_id);
  assert.equal(designatedFundActivity.payload.activity_count, 0);
  assert.equal(designatedFundActivity.payload.mismatch_review_required, false);
  assert.equal(designatedFundActivity.payload.silent_move_allowed, false);
  assert.equal(designatedFundActivity.payload.payment_executed, false);
  assert.equal(designatedFundActivity.payload.catalog_published, false);
  assert.equal(designatedFundActivity.payload.theology_decided, false);
  const activityText = JSON.stringify(designatedFundActivity.payload);
  assert.equal(activityText.includes('Building fund'), false);
  assert.equal(activityText.includes('Capital improvements'), false);
  assert.equal(activityText.includes('cents'), false);
  assert.equal(activityText.includes('memo'), false);
  assert.equal(activityText.includes('restriction_summary'), false);
  const financeFundDetail = await call(
    env,
    `/api/app/financial-integrity/fund?fund_id=${financeFund.payload.fund_id}`,
    {token: buyer.token}
  );
  assert.equal(financeFundDetail.response.status, 200);
  assert.equal(financeFundDetail.payload.restriction_summary.includes('Capital'), true);
  assert.equal('restriction_summary' in (await call(env, '/api/app/financial-integrity/funds', {token: buyer.token})).payload.items[0], false);
  const replayedFinanceFund = await call(env, '/api/app/financial-integrity/funds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-fnd-000000001',
      org_id: 'parish-fin-http-01',
      public_slug: 'building-fund-http',
      title: 'Building fund',
      restriction_version: 'rest-v1',
      restriction_summary: 'Capital improvements only.'
    }
  });
  assert.equal(replayedFinanceFund.response.status, 200);
  assert.equal(replayedFinanceFund.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/financial-integrity/funds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-fnd-000000004',
      org_id: 'parish-fin-http-01',
      public_slug: 'building-fund-http',
      title: 'Building fund copy',
      restriction_version: 'rest-v1',
      restriction_summary: 'Capital improvements only.'
    }
  })).response.status, 409);
  const httpChecksum = 'a'.repeat(64);
  const financeBatch = await call(env, '/api/app/financial-integrity/batches', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-bat-000000001',
      org_id: 'parish-fin-http-01',
      period_label: '2026-Q1',
      source_checksum: httpChecksum,
      transactions: [
        {direction: 'INFLOW', amount_cents: 5000, memo: 'Designated gift', fund_id: financeFund.payload.fund_id},
        {direction: 'OUTFLOW', amount_cents: 2000, memo: 'Approved capital invoice', fund_id: financeFund.payload.fund_id}
      ]
    }
  });
  assert.equal(financeBatch.response.status, 201);
  assert.equal(financeBatch.payload.money_moved, false);
  const financeBatchDetail = await call(
    env,
    `/api/app/financial-integrity/batch?batch_id=${financeBatch.payload.batch_id}`,
    {token: buyer.token}
  );
  assert.equal(financeBatchDetail.response.status, 200);
  assert.equal(financeBatchDetail.payload.source_checksum, httpChecksum);
  assert.equal('source_checksum' in (await call(env, '/api/app/financial-integrity/batches', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/financial-integrity/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fin-rpt-000000002',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 5000,
      expected_outflow_cents: 2000
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/financial-integrity/reports', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-rpt-000000003',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 5000,
      expected_outflow_cents: 2000,
      autonomous: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/financial-integrity/reports', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-rpt-000000004',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 4000,
      expected_outflow_cents: 2000
    }
  })).response.status, 409);
  const financeReport = await call(env, '/api/app/financial-integrity/reports', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-rpt-000000001',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 5000,
      expected_outflow_cents: 2000
    }
  });
  assert.equal(financeReport.response.status, 201);
  assert.equal(financeReport.payload.review_status, 'APPROVED');
  const financeReportDetail = await call(
    env,
    `/api/app/financial-integrity/report?report_id=${financeReport.payload.report_id}`,
    {token: buyer.token}
  );
  assert.equal(financeReportDetail.response.status, 200);
  assert.equal(financeReportDetail.payload.total_inflow_cents, 5000);
  assert.equal('total_inflow_cents' in (await call(env, '/api/app/financial-integrity/reports', {token: buyer.token})).payload.items[0], false);
  const replayedFinanceReport = await call(env, '/api/app/financial-integrity/reports', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-rpt-000000001',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 5000,
      expected_outflow_cents: 2000
    }
  });
  assert.equal(replayedFinanceReport.response.status, 200);
  assert.equal(replayedFinanceReport.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/financial-integrity/anomalies', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fin-anm-000000002',
      transaction_id: financeBatch.payload.transactions[1].transaction_id,
      rule_version: 'rule-v1',
      rationale: 'Outflow near threshold for capital review.'
    }
  })).response.status, 403);
  const financeAnomaly = await call(env, '/api/app/financial-integrity/anomalies', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-anm-000000001',
      transaction_id: financeBatch.payload.transactions[1].transaction_id,
      rule_version: 'rule-v1',
      rationale: 'Outflow near threshold for capital review.'
    }
  });
  assert.equal(financeAnomaly.response.status, 201);
  assert.equal(financeAnomaly.payload.conclusive, false);
  const financeAnomalyDetail = await call(
    env,
    `/api/app/financial-integrity/anomaly?anomaly_id=${financeAnomaly.payload.anomaly_id}`,
    {token: buyer.token}
  );
  assert.equal(financeAnomalyDetail.response.status, 200);
  assert.equal(financeAnomalyDetail.payload.rationale.includes('capital review'), true);
  assert.equal('rationale' in (await call(env, '/api/app/financial-integrity/anomalies', {token: buyer.token})).payload.items[0], false);
  const resolvedFinanceAnomaly = await call(env, '/api/app/financial-integrity/anomalies/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-res-000000001',
      anomaly_id: financeAnomaly.payload.anomaly_id,
      decision: 'EXPLAINED',
      explanation: 'Invoice matched approved capital package.'
    }
  });
  assert.equal(resolvedFinanceAnomaly.response.status, 201);
  assert.equal(resolvedFinanceAnomaly.payload.status, 'EXPLAINED');
  assert.equal((await call(
    env,
    `/api/app/financial-integrity/fund?fund_id=${financeFund.payload.fund_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/financial-integrity/funds', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-fnd-000000006',
      org_id: 'parish-fin-http-01',
      public_slug: 'photo-refused-fund',
      title: 'Photos are refused.',
      restriction_version: 'rest-v1',
      restriction_summary: 'Capital improvements only.',
      photo: 'fund.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/financial-integrity/fund', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/financial-integrity/fund?fund_id=fin-fnd-missing-fund-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/financial-integrity/batches?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-bat-000000005',
      org_id: 'parish-fin-http-01',
      period_label: '2026-Q1',
      source_checksum: httpChecksum,
      transactions: [{direction: 'INFLOW', amount_cents: 1000, memo: 'Extra query is refused.'}]
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/financial-integrity/reports?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fin-rpt-000000005',
      batch_id: financeBatch.payload.batch_id,
      expected_inflow_cents: 5000,
      expected_outflow_cents: 2000
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/ecumenical-research/projects', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/ecumenical-research/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-prj-000000002',
      title: 'Ranked comparison',
      topic_summary: 'Prove which tradition is superior.',
      traditions: ['Catholic', 'Orthodox']
    }
  })).response.status, 400);
  const ecumenicalProject = await call(env, '/api/app/ecumenical-research/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-prj-000000001',
      title: 'Baptism comparison',
      topic_summary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox', 'Lutheran']
    }
  });
  assert.equal(ecumenicalProject.response.status, 201);
  assert.equal(ecumenicalProject.payload.ranking_or_merge, false);
  const ecumenicalProjectDetail = await call(
    env,
    `/api/app/ecumenical-research/project?project_id=${ecumenicalProject.payload.project_id}`,
    {token: buyer.token}
  );
  assert.equal(ecumenicalProjectDetail.response.status, 200);
  assert.equal(ecumenicalProjectDetail.payload.topic_summary.includes('without ranking'), true);
  assert.equal('topic_summary' in (await call(env, '/api/app/ecumenical-research/projects', {token: buyer.token})).payload.items[0], false);
  const replayedEcumenicalProject = await call(env, '/api/app/ecumenical-research/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-prj-000000001',
      title: 'Baptism comparison',
      topic_summary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox', 'Lutheran']
    }
  });
  assert.equal(replayedEcumenicalProject.response.status, 200);
  assert.equal(replayedEcumenicalProject.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ecumenical-research/sources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-src-000000002',
      public_slug: 'ccc-baptism-demo-http',
      tradition_label: 'Catholic',
      title: 'Catechism baptism excerpt',
      issuer_label: 'Holy See',
      edition_label: 'Demo edition',
      locator: 'CCC demo 1213',
      verified: true
    }
  })).response.status, 403);
  const ecumenicalSource = await call(env, '/api/app/ecumenical-research/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ecu-src-000000001',
      public_slug: 'ccc-baptism-demo-http',
      tradition_label: 'Catholic',
      title: 'Catechism baptism excerpt',
      issuer_label: 'Holy See',
      edition_label: 'Demo edition',
      locator: 'CCC demo 1213',
      verified: true
    }
  });
  assert.equal(ecumenicalSource.response.status, 201);
  const ecumenicalSourceDetail = await call(
    env,
    `/api/app/ecumenical-research/source?source_id=${ecumenicalSource.payload.source_id}`,
    {token: buyer.token}
  );
  assert.equal(ecumenicalSourceDetail.response.status, 200);
  assert.equal(ecumenicalSourceDetail.payload.title.includes('Catechism'), true);
  assert.equal((await call(env, '/api/app/ecumenical-research/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ecu-src-000000004',
      public_slug: 'ccc-baptism-demo-http',
      tradition_label: 'Catholic',
      title: 'Catechism baptism excerpt copy',
      issuer_label: 'Holy See',
      edition_label: 'Demo edition',
      locator: 'CCC demo 1213',
      verified: true
    }
  })).response.status, 409);
  const ecumenicalReview = await call(env, '/api/app/ecumenical-research/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-rev-000000001',
      project_id: ecumenicalProject.payload.project_id,
      tradition_scope: 'Orthodox',
      decision: 'OBJECT',
      rationale: 'Material difference on chrismation timing remains unresolved for publication.'
    }
  });
  assert.equal(ecumenicalReview.response.status, 201);
  assert.equal(ecumenicalReview.payload.publication_allowed, false);
  const ecumenicalReviewDetail = await call(
    env,
    `/api/app/ecumenical-research/review?review_id=${ecumenicalReview.payload.review_id}`,
    {token: buyer.token}
  );
  assert.equal(ecumenicalReviewDetail.response.status, 200);
  assert.equal(ecumenicalReviewDetail.payload.rationale.includes('unresolved'), true);
  assert.equal('rationale' in (await call(env, '/api/app/ecumenical-research/reviews', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/ecumenical-research/project?project_id=${ecumenicalProject.payload.project_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/ecumenical-research/projects', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-prj-000000005',
      title: 'Photos are refused.',
      topic_summary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox'],
      photo: 'project.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/ecumenical-research/review', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ecumenical-research/review?review_id=ecu-rev-missing-review-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/ecumenical-research/projects?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-prj-000000006',
      title: 'Extra query is refused.',
      topic_summary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox']
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/ecumenical-research/reviews?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ecu-rev-000000005',
      project_id: ecumenicalProject.payload.project_id,
      tradition_scope: 'Orthodox',
      decision: 'OBJECT',
      rationale: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/ai-literacy/courses', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/ai-literacy/courses', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ail-crs-000000002',
      public_slug: 'ai-basics-http',
      title: 'Catholic AI basics',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.'
    }
  })).response.status, 403);
  const literacyCourse = await call(env, '/api/app/ai-literacy/courses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-crs-000000001',
      public_slug: 'ai-basics-http',
      title: 'Catholic AI basics',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.'
    }
  });
  assert.equal(literacyCourse.response.status, 201);
  assert.equal(literacyCourse.payload.autonomous_theology, false);
  const literacyCourseDetail = await call(
    env,
    `/api/app/ai-literacy/course?course_id=${literacyCourse.payload.course_id}`,
    {token: buyer.token}
  );
  assert.equal(literacyCourseDetail.response.status, 200);
  assert.equal(literacyCourseDetail.payload.objectives_summary.includes('synthetic'), true);
  assert.equal('objectives_summary' in (await call(env, '/api/app/ai-literacy/courses', {token: buyer.token})).payload.items[0], false);
  const replayedLiteracyCourse = await call(env, '/api/app/ai-literacy/courses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-crs-000000001',
      public_slug: 'ai-basics-http',
      title: 'Catholic AI basics',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.'
    }
  });
  assert.equal(replayedLiteracyCourse.response.status, 200);
  assert.equal(replayedLiteracyCourse.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/ai-literacy/courses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-crs-000000004',
      public_slug: 'ai-basics-http',
      title: 'Catholic AI basics copy',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.'
    }
  })).response.status, 409);
  const literacyLesson = await call(env, '/api/app/ai-literacy/lessons', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-lsn-000000001',
      course_id: literacyCourse.payload.course_id,
      lesson_order: 1,
      title: 'Ethical limits',
      content_summary: 'AI may be uncertain, biased, or incomplete; humans retain authority.',
      ethical_limits_summary: 'Do not use AI for doctrine, pastoral judgment, diagnosis, or authorization.'
    }
  });
  assert.equal(literacyLesson.response.status, 201);
  assert.equal(literacyLesson.payload.conformity_score, null);
  const literacyLessonDetail = await call(
    env,
    `/api/app/ai-literacy/lesson?lesson_id=${literacyLesson.payload.lesson_id}`,
    {token: buyer.token}
  );
  assert.equal(literacyLessonDetail.response.status, 200);
  assert.equal(literacyLessonDetail.payload.ethical_limits_summary.includes('doctrine'), true);
  const literacyExercise = await call(env, '/api/app/ai-literacy/exercises', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-ex-0000000001',
      lesson_id: literacyLesson.payload.lesson_id,
      title: 'Fabricated citation drill',
      scenario_summary: 'An AI answer invents a Catechism paragraph. Critique the claim with synthetic fixtures only.'
    }
  });
  assert.equal(literacyExercise.response.status, 201);
  assert.equal(literacyExercise.payload.synthetic_only, true);
  const literacyAttempt = await call(env, '/api/app/ai-literacy/attempts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ail-att-000000001',
      exercise_id: literacyExercise.payload.exercise_id,
      critique_summary: 'The citation does not exist; the claim is unsupported and should be escalated to a human reviewer.',
      uncertainty_note: 'I am unsure whether a nearby real paragraph exists; confidence is low.',
      recognized_fabricated_citation: true
    }
  });
  assert.equal(literacyAttempt.response.status, 201);
  assert.equal(literacyAttempt.payload.conformity_score, null);
  const literacyAttemptDetail = await call(
    env,
    `/api/app/ai-literacy/attempt?attempt_id=${literacyAttempt.payload.attempt_id}`,
    {token: buyer.token}
  );
  assert.equal(literacyAttemptDetail.response.status, 200);
  assert.equal(literacyAttemptDetail.payload.critique_summary.includes('unsupported'), true);
  assert.equal('critique_summary' in (await call(env, '/api/app/ai-literacy/attempts', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/ai-literacy/course?course_id=${literacyCourse.payload.course_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/ai-literacy/courses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-crs-000000005',
      public_slug: 'photo-refused-http',
      title: 'Photos are refused.',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.',
      photo: 'course.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/ai-literacy/attempt', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/ai-literacy/attempt?attempt_id=ail-att-missing-attempt-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/ai-literacy/courses?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ail-crs-000000006',
      public_slug: 'extra-query-course',
      title: 'Extra query is refused.',
      objectives_summary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sources_summary: 'Reviewed Catholic educational guidance and privacy notes.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/ai-literacy/attempts?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ail-att-000000005',
      exercise_id: literacyExercise.payload.exercise_id,
      critique_summary: 'Extra query is refused.',
      uncertainty_note: 'Confidence is low.',
      recognized_fabricated_citation: true
    }
  })).response.status, 404);
  const instituteChecksum = 'c'.repeat(64);
  assert.equal((await call(env, '/api/app/institute-knowledge/institutes', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/institute-knowledge/institutes', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-rik-ins-000000002',
      public_slug: 'demo-sisters-http',
      name: 'Demo Sisters of Mercy',
      community_label: 'Religious institute demo'
    }
  })).response.status, 403);
  const institute = await call(env, '/api/app/institute-knowledge/institutes', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-ins-000000001',
      public_slug: 'demo-sisters-http',
      name: 'Demo Sisters of Mercy',
      community_label: 'Religious institute demo'
    }
  });
  assert.equal(institute.response.status, 201);
  assert.equal(institute.payload.file_uploaded, false);
  const instituteDetail = await call(
    env,
    `/api/app/institute-knowledge/institute?institute_id=${institute.payload.institute_id}`,
    {token: buyer.token}
  );
  assert.equal(instituteDetail.response.status, 200);
  assert.equal(instituteDetail.payload.community_label.includes('institute'), true);
  assert.equal('community_label' in (await call(env, '/api/app/institute-knowledge/institutes', {token: buyer.token})).payload.items[0], false);
  const replayedInstitute = await call(env, '/api/app/institute-knowledge/institutes', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-ins-000000001',
      public_slug: 'demo-sisters-http',
      name: 'Demo Sisters of Mercy',
      community_label: 'Religious institute demo'
    }
  });
  assert.equal(replayedInstitute.response.status, 200);
  assert.equal(replayedInstitute.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/institute-knowledge/institutes', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-ins-000000004',
      public_slug: 'demo-sisters-http',
      name: 'Demo Sisters copy',
      community_label: 'Religious institute demo'
    }
  })).response.status, 409);
  const collection = await call(env, '/api/app/institute-knowledge/collections', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-col-000000001',
      institute_id: institute.payload.institute_id,
      title: 'Founding papers',
      scope_note: 'Approved public and restricted founding materials.',
      access_class: 'MEMBER'
    }
  });
  assert.equal(collection.response.status, 201);
  const publicRecord = await call(env, '/api/app/institute-knowledge/records', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-rec-000000001',
      institute_id: institute.payload.institute_id,
      collection_id: collection.payload.collection_id,
      public_identifier: 'founding-charter-http',
      title: 'Founding charter excerpt',
      provenance_summary: 'Archivist-approved public excerpt with citation.',
      access_class: 'PUBLIC',
      approved: true
    }
  });
  assert.equal(publicRecord.response.status, 201);
  const publicRecordDetail = await call(
    env,
    `/api/app/institute-knowledge/record?record_id=${publicRecord.payload.record_id}`,
    {token: buyer.token}
  );
  assert.equal(publicRecordDetail.response.status, 200);
  const restrictedRecord = await call(env, '/api/app/institute-knowledge/records', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-rec-000000003',
      institute_id: institute.payload.institute_id,
      collection_id: collection.payload.collection_id,
      public_identifier: 'private-ledger-http',
      title: 'Restricted ledger note',
      provenance_summary: 'Member-only provenance.',
      access_class: 'RESTRICTED'
    }
  });
  assert.equal((await call(
    env,
    `/api/app/institute-knowledge/record?record_id=${restrictedRecord.payload.record_id}`,
    {token: buyer.token}
  )).response.status, 404);
  const contribution = await call(env, '/api/app/institute-knowledge/contributions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-rik-dep-000000001',
      institute_id: institute.payload.institute_id,
      title: 'Oral history note',
      summary: 'Quarantined contribution awaiting appraisal.',
      consent_version: 'v1'
    }
  });
  assert.equal(contribution.response.status, 201);
  assert.equal(contribution.payload.self_published, false);
  const preservation = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-pre-000000001',
      contribution_id: contribution.payload.contribution_id,
      event_type: 'FIXITY_CHECK',
      before_checksum: instituteChecksum,
      after_checksum: instituteChecksum
    }
  });
  assert.equal(preservation.response.status, 201);
  assert.equal(preservation.payload.result, 'PASSED');
  assert.equal((await call(
    env,
    `/api/app/institute-knowledge/institute?institute_id=${institute.payload.institute_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/institute-knowledge/institutes', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-ins-000000005',
      public_slug: 'photo-refused-http',
      name: 'Photos are refused.',
      community_label: 'Religious institute demo',
      photo: 'institute.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/institute-knowledge/event', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/institute-knowledge/event?event_id=rik-pre-missing-event-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/institute-knowledge/institutes?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rik-ins-000000006',
      public_slug: 'extra-query-inst',
      name: 'Extra query is refused.',
      community_label: 'Religious institute demo'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/institute-knowledge/contributions?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-rik-dep-000000005',
      institute_id: institute.payload.institute_id,
      title: 'Extra query is refused.',
      summary: 'Quarantined contribution awaiting appraisal.',
      consent_version: 'v1'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/crisis-coordination/reports', {token: buyer.token})).payload.state, 'empty');
  const crisisReport = await call(env, '/api/app/crisis-coordination/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000001',
      organization_label: 'Demo Parish HTTP',
      category: 'Weather',
      factual_summary: 'Roof leak reported after a storm. Building is already evacuated.',
      imminent_danger: true
    }
  });
  assert.equal(crisisReport.response.status, 201);
  assert.equal(crisisReport.payload.emergency_dispatch, false);
  assert.equal(crisisReport.payload.declares_incident, false);
  const crisisReportDetail = await call(
    env,
    `/api/app/crisis-coordination/report?report_id=${crisisReport.payload.report_id}`,
    {token: buyer.token}
  );
  assert.equal(crisisReportDetail.response.status, 200);
  assert.equal(crisisReportDetail.payload.factual_summary.includes('evacuated'), true);
  assert.equal('factual_summary' in (await call(env, '/api/app/crisis-coordination/reports', {token: buyer.token})).payload.items[0], false);
  const replayedCrisisReport = await call(env, '/api/app/crisis-coordination/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000001',
      organization_label: 'Demo Parish HTTP',
      category: 'Weather',
      factual_summary: 'Roof leak reported after a storm. Building is already evacuated.',
      imminent_danger: true
    }
  });
  assert.equal(replayedCrisisReport.response.status, 200);
  assert.equal(replayedCrisisReport.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/crisis-coordination/incidents', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-inc-000000002',
      report_id: crisisReport.payload.report_id,
      mode: 'DRILL',
      severity: 'MODERATE'
    }
  })).response.status, 403);
  const crisisIncident = await call(env, '/api/app/crisis-coordination/incidents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-inc-000000001',
      report_id: crisisReport.payload.report_id,
      mode: 'DRILL',
      severity: 'MODERATE'
    }
  });
  assert.equal(crisisIncident.response.status, 201);
  assert.equal(crisisIncident.payload.automation_dispatch, false);
  assert.equal((await call(
    env,
    `/api/app/crisis-coordination/incident?incident_id=${crisisIncident.payload.incident_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(env, '/api/app/crisis-coordination/alerts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-alt-000000003',
      incident_id: crisisIncident.payload.incident_id,
      message_summary: 'Unapproved alert is refused.',
      audience_summary: 'Sandbox drill roster',
      approved: false
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/alerts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-alt-000000004',
      incident_id: crisisIncident.payload.incident_id,
      message_summary: 'Drill cannot force a real audience.',
      audience_summary: 'Sandbox drill roster',
      approved: true,
      force_real_audience: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/alerts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-alt-000000005',
      incident_id: crisisIncident.payload.incident_id,
      message_summary: 'Automation cannot send.',
      audience_summary: 'Sandbox drill roster',
      approved: true,
      automation_send: true
    }
  })).response.status, 400);
  const crisisAlert = await call(env, '/api/app/crisis-coordination/alerts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-alt-000000001',
      incident_id: crisisIncident.payload.incident_id,
      message_summary: 'Drill: remain in place until the commander closes the exercise.',
      audience_summary: 'Sandbox drill roster',
      approved: true
    }
  });
  assert.equal(crisisAlert.response.status, 201);
  assert.equal(crisisAlert.payload.delivery_mode, 'DRILL_SANDBOX');
  assert.equal(crisisAlert.payload.live_send, false);
  assert.equal((await call(
    env,
    `/api/app/crisis-coordination/alert?alert_id=${crisisAlert.payload.alert_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal('message_summary' in (await call(env, '/api/app/crisis-coordination/alerts', {token: buyer.token})).payload.items[0], false);
  const crisisTask = await call(env, '/api/app/crisis-coordination/tasks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-tsk-000000001',
      incident_id: crisisIncident.payload.incident_id,
      instruction_summary: 'Confirm the building remains empty until the commander closes the drill.'
    }
  });
  assert.equal(crisisTask.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/crisis-coordination/task?task_id=${crisisTask.payload.task_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/crisis-coordination/report?report_id=${crisisReport.payload.report_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/crisis-coordination/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000005',
      organization_label: 'Photos refused',
      category: 'Weather',
      factual_summary: 'Photos are refused.',
      photo: 'scene.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000007',
      organization_label: 'Autonomous refused',
      category: 'Weather',
      factual_summary: 'Autonomous dispatch is refused.',
      autonomous: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000008',
      organization_label: 'Dispatch refused',
      category: 'Weather',
      factual_summary: 'Emergency dispatch is refused.',
      emergency_dispatch: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/report', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/crisis-coordination/report?report_id=crs-rpt-missing-report-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/crisis-coordination/reports?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-crs-rpt-000000006',
      organization_label: 'Extra query is refused.',
      category: 'Weather',
      factual_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/crisis-coordination/alerts?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-crs-alt-000000006',
      incident_id: crisisIncident.payload.incident_id,
      message_summary: 'Extra query is refused.',
      audience_summary: 'Sandbox drill roster',
      approved: true
    }
  })).response.status, 404);
  const clergyNow = Math.floor(Date.now() / 1000) + 86_400;
  assert.equal((await call(env, '/api/app/clergy-office/offices', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/clergy-office/offices', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-off-000000002',
      public_slug: 'demo-rectory-http',
      name: 'Demo Rectory Office'
    }
  })).response.status, 403);
  const clergyOffice = await call(env, '/api/app/clergy-office/offices', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-off-000000001',
      public_slug: 'demo-rectory-http',
      name: 'Demo Rectory Office'
    }
  });
  assert.equal(clergyOffice.response.status, 201);
  assert.equal(clergyOffice.payload.confession_content, false);
  const clergyOfficeDetail = await call(
    env,
    `/api/app/clergy-office/office?office_id=${clergyOffice.payload.office_id}`,
    {token: buyer.token}
  );
  assert.equal(clergyOfficeDetail.response.status, 200);
  const replayedClergyOffice = await call(env, '/api/app/clergy-office/offices', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-off-000000001',
      public_slug: 'demo-rectory-http',
      name: 'Demo Rectory Office'
    }
  });
  assert.equal(replayedClergyOffice.response.status, 200);
  assert.equal(replayedClergyOffice.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/clergy-office/appointments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-apr-000000005',
      office_id: clergyOffice.payload.office_id,
      request_type: 'Confession scheduling',
      preferred_window_summary: 'Tomorrow morning'
    }
  })).response.status, 400);
  const clergyAppointment = await call(env, '/api/app/clergy-office/appointments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-apr-000000001',
      office_id: clergyOffice.payload.office_id,
      request_type: 'Parish meeting',
      preferred_window_summary: 'Weekday afternoon'
    }
  });
  assert.equal(clergyAppointment.response.status, 201);
  assert.equal(clergyAppointment.payload.eligibility_implied, false);
  const clergyAppointmentDetail = await call(
    env,
    `/api/app/clergy-office/appointment?appointment_request_id=${clergyAppointment.payload.appointment_request_id}`,
    {token: buyer.token}
  );
  assert.equal(clergyAppointmentDetail.response.status, 200);
  assert.equal('preferred_window_summary' in (await call(env, '/api/app/clergy-office/appointments', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-offr-000000002',
      appointment_request_id: clergyAppointment.payload.appointment_request_id,
      starts_at: clergyNow,
      ends_at: clergyNow + 3600,
      expires_at: clergyNow + 7200
    }
  })).response.status, 403);
  const clergyOffer = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-offr-000000001',
      appointment_request_id: clergyAppointment.payload.appointment_request_id,
      starts_at: clergyNow,
      ends_at: clergyNow + 3600,
      expires_at: clergyNow + 7200
    }
  });
  assert.equal(clergyOffer.response.status, 201);
  assert.equal((await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-offr-000000003',
      appointment_request_id: clergyAppointment.payload.appointment_request_id,
      starts_at: clergyNow + 1800,
      ends_at: clergyNow + 5400,
      expires_at: clergyNow + 7200
    }
  })).response.status, 409);
  const clergyAccept = await call(env, '/api/app/clergy-office/accept', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-acc-000000001',
      offer_id: clergyOffer.payload.offer_id
    }
  });
  assert.equal(clergyAccept.response.status, 201);
  assert.equal(clergyAccept.payload.status, 'CONFIRMED');
  const clergyGeneral = await call(env, '/api/app/clergy-office/correspondence', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-cor-000000001',
      office_id: clergyOffice.payload.office_id,
      subject_summary: 'General parish bulletin note',
      confidentiality: 'GENERAL'
    }
  });
  assert.equal(clergyGeneral.response.status, 201);
  const clergyPrivate = await call(env, '/api/app/clergy-office/correspondence', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-cor-000000002',
      office_id: clergyOffice.payload.office_id,
      subject_summary: 'Clergy-only personnel note',
      confidentiality: 'CLERGY_ONLY'
    }
  });
  assert.equal((await call(
    env,
    `/api/app/clergy-office/item?correspondence_id=${clergyPrivate.payload.correspondence_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/clergy-office/drafts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-dft-000000003',
      correspondence_id: clergyGeneral.payload.correspondence_id,
      template_version: 'v1',
      draft_summary: 'Auto-send this reply',
      autonomous_send: true
    }
  })).response.status, 400);
  const clergyDraft = await call(env, '/api/app/clergy-office/drafts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-dft-000000001',
      correspondence_id: clergyGeneral.payload.correspondence_id,
      template_version: 'bulletin-v1',
      draft_summary: 'Thank you for writing. A staff member will follow up.'
    }
  });
  assert.equal(clergyDraft.response.status, 201);
  assert.equal(clergyDraft.payload.autonomous_send, false);
  assert.equal((await call(env, '/api/app/clergy-office/drafts', {token: buyer.token})).response.status, 403);
  const clergyTask = await call(env, '/api/app/clergy-office/tasks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-tsk-000000001',
      office_id: clergyOffice.payload.office_id,
      title: 'Prepare weekly mail batch',
      recurrence_rule: 'WEEKLY'
    }
  });
  assert.equal(clergyTask.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/clergy-office/task?task_id=${clergyTask.payload.task_id}`,
    {token: ownerToken}
  )).response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/clergy-office/office?office_id=${clergyOffice.payload.office_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/clergy-office/offices', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-off-000000005',
      public_slug: 'photo-refused-office',
      name: 'Photos are refused.',
      photo: 'office.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/clergy-office/office', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/clergy-office/office?office_id=caa-off-missing-office-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/clergy-office/offices?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-caa-off-000000006',
      public_slug: 'extra-query-office',
      name: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/clergy-office/appointments?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-caa-apr-000000006',
      office_id: clergyOffice.payload.office_id,
      request_type: 'Parish meeting',
      preferred_window_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const seminaryBuyerSubject = sqlite.prepare(
    "SELECT account_subject FROM member_accounts WHERE handle='http-ctr-buyer'"
  ).get().account_subject;
  assert.equal((await call(env, '/api/app/seminary-formation/programs', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-prg-000000002',
      public_slug: 'theology-year-1-http',
      title: 'Theology Year One',
      curriculum_summary: 'Introductory Catholic theology for first-year seminarians.'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000005',
      public_slug: 'confession-refused-http',
      title: 'Confession practicum',
      curriculum_summary: 'Internal forum notes are refused.'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000006',
      public_slug: 'score-refused-http',
      title: 'Theology Year One',
      curriculum_summary: 'Introductory Catholic theology for first-year seminarians.',
      vocation_score: 7
    }
  })).response.status, 400);
  const seminaryProgram = await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000001',
      public_slug: 'theology-year-1-http',
      title: 'Theology Year One',
      curriculum_summary: 'Introductory Catholic theology for first-year seminarians.'
    }
  });
  assert.equal(seminaryProgram.response.status, 201);
  assert.equal(seminaryProgram.payload.vocation_score, null);
  assert.equal(seminaryProgram.payload.live_email, false);
  const seminaryProgramDetail = await call(
    env,
    `/api/app/seminary-formation/program?program_id=${seminaryProgram.payload.program_id}`,
    {token: buyer.token}
  );
  assert.equal(seminaryProgramDetail.response.status, 200);
  assert.equal(seminaryProgramDetail.payload.curriculum_summary.includes('seminarians'), true);
  assert.equal('curriculum_summary' in (await call(env, '/api/app/seminary-formation/programs', {token: buyer.token})).payload.items[0], false);
  const replayedSeminaryProgram = await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000001',
      public_slug: 'theology-year-1-http',
      title: 'Theology Year One',
      curriculum_summary: 'Introductory Catholic theology for first-year seminarians.'
    }
  });
  assert.equal(replayedSeminaryProgram.response.status, 200);
  assert.equal(replayedSeminaryProgram.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/seminary-formation/enrollments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-enr-000000002',
      program_id: seminaryProgram.payload.program_id,
      learner_subject: seminaryBuyerSubject
    }
  })).response.status, 403);
  const seminaryEnrollment = await call(env, '/api/app/seminary-formation/enrollments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-enr-000000001',
      program_id: seminaryProgram.payload.program_id,
      learner_subject: seminaryBuyerSubject
    }
  });
  assert.equal(seminaryEnrollment.response.status, 201);
  const seminaryEnrollmentDetail = await call(
    env,
    `/api/app/seminary-formation/enrollment?enrollment_id=${seminaryEnrollment.payload.enrollment_id}`,
    {token: buyer.token}
  );
  assert.equal(seminaryEnrollmentDetail.response.status, 200);
  const seminaryModule = await call(env, '/api/app/seminary-formation/modules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-mod-000000001',
      program_id: seminaryProgram.payload.program_id,
      module_order: 1,
      title: 'Introduction to the Catechism',
      readings_summary: 'Catechism excerpts on revelation and faith.'
    }
  });
  assert.equal(seminaryModule.response.status, 201);
  const seminaryModuleDetail = await call(
    env,
    `/api/app/seminary-formation/module?module_id=${seminaryModule.payload.module_id}`,
    {token: buyer.token}
  );
  assert.equal(seminaryModuleDetail.payload.readings_summary.includes('Catechism'), true);
  assert.equal('readings_summary' in (await call(env, '/api/app/seminary-formation/modules', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/seminary-formation/assignments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-asg-000000002',
      enrollment_id: seminaryEnrollment.payload.enrollment_id,
      title: 'Write a synthesis of revelation',
      instructions_summary: 'Summarize the assigned Catechism excerpts in your own words.'
    }
  })).response.status, 403);
  const seminaryAssignment = await call(env, '/api/app/seminary-formation/assignments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-asg-000000001',
      enrollment_id: seminaryEnrollment.payload.enrollment_id,
      formator_subject: ownerSubject,
      title: 'Write a synthesis of revelation',
      instructions_summary: 'Summarize the assigned Catechism excerpts in your own words.'
    }
  });
  assert.equal(seminaryAssignment.response.status, 201);
  const seminaryAssignmentDetail = await call(
    env,
    `/api/app/seminary-formation/assignment?assignment_id=${seminaryAssignment.payload.assignment_id}`,
    {token: buyer.token}
  );
  assert.equal(seminaryAssignmentDetail.payload.instructions_summary.includes('Catechism'), true);
  assert.equal('instructions_summary' in (await call(env, '/api/app/seminary-formation/assignments', {token: buyer.token})).payload.items[0], false);
  const seminarySubmission = await call(env, '/api/app/seminary-formation/submissions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-sub-000000001',
      assignment_id: seminaryAssignment.payload.assignment_id,
      evidence_summary: 'Revelation is received in Scripture and Tradition, not invented by the student.'
    }
  });
  assert.equal(seminarySubmission.response.status, 201);
  const seminarySubmissionDetail = await call(
    env,
    `/api/app/seminary-formation/submission?submission_id=${seminarySubmission.payload.submission_id}`,
    {token: buyer.token}
  );
  assert.equal(seminarySubmissionDetail.payload.evidence_summary.includes('Tradition'), true);
  assert.equal('evidence_summary' in (await call(env, '/api/app/seminary-formation/submissions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/seminary-formation/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-rev-000000002',
      assignment_id: seminaryAssignment.payload.assignment_id,
      feedback_summary: 'Buyer review is refused.'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/seminary-formation/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-rev-000000003',
      assignment_id: seminaryAssignment.payload.assignment_id,
      feedback_summary: 'AI review is refused.',
      ai_completed: true
    }
  })).response.status, 400);
  const seminaryReview = await call(env, '/api/app/seminary-formation/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-rev-000000001',
      assignment_id: seminaryAssignment.payload.assignment_id,
      feedback_summary: 'The synthesis correctly distinguishes received revelation from private opinion.'
    }
  });
  assert.equal(seminaryReview.response.status, 201);
  assert.equal(seminaryReview.payload.ai_completed, false);
  const seminaryReviewDetail = await call(
    env,
    `/api/app/seminary-formation/review?review_id=${seminaryReview.payload.review_id}`,
    {token: buyer.token}
  );
  assert.equal(seminaryReviewDetail.payload.feedback_summary.includes('revelation'), true);
  assert.equal('feedback_summary' in (await call(env, '/api/app/seminary-formation/reviews', {token: buyer.token})).payload.items[0], false);
  const publicResource = await call(env, '/api/app/seminary-formation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-res-000000001',
      public_slug: 'ccc-excerpt-http',
      title: 'Catechism excerpt on revelation',
      citation: 'Catechism of the Catholic Church, nn. 50-73.',
      license_status: 'ACTIVE',
      access_class: 'PUBLIC'
    }
  });
  assert.equal(publicResource.response.status, 201);
  const publicResourceDetail = await call(
    env,
    `/api/app/seminary-formation/resource?resource_id=${publicResource.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(publicResourceDetail.payload.citation.includes('Catechism'), true);
  const restrictedResource = await call(env, '/api/app/seminary-formation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-res-000000002',
      public_slug: 'restricted-archive-http',
      title: 'Restricted seminary archive note',
      citation: 'Internal formation archive, unpublished.',
      license_status: 'ACTIVE',
      access_class: 'RESTRICTED'
    }
  });
  assert.equal((await call(
    env,
    `/api/app/seminary-formation/resource?resource_id=${restrictedResource.payload.resource_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/seminary-formation/resources', {token: buyer.token})).payload.items.some(
    (item) => item.resource_id === restrictedResource.payload.resource_id
  ), false);
  assert.equal((await call(env, '/api/app/seminary-formation/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-sfc-res-000000003',
      public_slug: 'buyer-resource-http',
      title: 'Buyer resource is refused',
      citation: 'Not published.',
      license_status: 'ACTIVE',
      access_class: 'PUBLIC'
    }
  })).response.status, 403);
  assert.equal((await call(
    env,
    `/api/app/seminary-formation/program?program_id=${seminaryProgram.payload.program_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/seminary-formation/programs', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000008',
      public_slug: 'photo-refused-program',
      title: 'Photos are refused.',
      curriculum_summary: 'Photos are refused.',
      photo: 'program.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/seminary-formation/program', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/seminary-formation/program?program_id=sfc-prg-missing-program-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/seminary-formation/programs?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-prg-000000010',
      public_slug: 'extra-query-program',
      title: 'Extra query is refused.',
      curriculum_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/seminary-formation/assignments?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-sfc-asg-000000006',
      enrollment_id: seminaryEnrollment.payload.enrollment_id,
      title: 'Extra query is refused',
      instructions_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const archiveChecksum = '9'.repeat(64);
  assert.equal((await call(env, '/api/app/archive-verification/archives', {token: buyer.token})).payload.state, 'empty');
  assert.equal((await call(env, '/api/app/archive-verification/archives', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eav-arc-000000002',
      public_slug: 'demo-diocesan-archive-http',
      title: 'Demo diocesan archive',
      holding_summary: 'Verified historical holdings with provenance.'
    }
  })).response.status, 403);
  const archiveHttp = await call(env, '/api/app/archive-verification/archives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-arc-000000001',
      public_slug: 'demo-diocesan-archive-http',
      title: 'Demo diocesan archive',
      holding_summary: 'Verified historical holdings with provenance.'
    }
  });
  assert.equal(archiveHttp.response.status, 201);
  assert.equal(archiveHttp.payload.file_uploaded, false);
  const archiveHttpDetail = await call(
    env,
    `/api/app/archive-verification/archive?archive_id=${archiveHttp.payload.archive_id}`,
    {token: buyer.token}
  );
  assert.equal(archiveHttpDetail.payload.holding_summary.includes('holdings'), true);
  assert.equal('holding_summary' in (await call(env, '/api/app/archive-verification/archives', {token: buyer.token})).payload.items[0], false);
  const replayedArchiveHttp = await call(env, '/api/app/archive-verification/archives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-arc-000000001',
      public_slug: 'demo-diocesan-archive-http',
      title: 'Demo diocesan archive',
      holding_summary: 'Verified historical holdings with provenance.'
    }
  });
  assert.equal(replayedArchiveHttp.response.status, 200);
  assert.equal(replayedArchiveHttp.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/archive-verification/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-doc-000000005',
      archive_id: archiveHttp.payload.archive_id,
      public_reference: 'unverified-public-http',
      title: 'Unverified public note',
      provenance_summary: 'Needs review before publication.',
      access_class: 'PUBLIC',
      source_image_hash: archiveChecksum,
      verified: false
    }
  })).response.status, 400);
  const publicDocHttp = await call(env, '/api/app/archive-verification/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-doc-000000001',
      archive_id: archiveHttp.payload.archive_id,
      public_reference: 'charter-excerpt-http',
      title: 'Charter excerpt http',
      provenance_summary: 'Verified public excerpt with citation.',
      access_class: 'PUBLIC',
      source_image_hash: archiveChecksum,
      verified: true
    }
  });
  assert.equal(publicDocHttp.response.status, 201);
  const publicDocHttpDetail = await call(
    env,
    `/api/app/archive-verification/document?document_id=${publicDocHttp.payload.document_id}`,
    {token: buyer.token}
  );
  assert.equal(publicDocHttpDetail.payload.provenance_summary.includes('citation'), true);
  assert.equal('provenance_summary' in (await call(env, '/api/app/archive-verification/documents', {token: buyer.token})).payload.items.find(
    (item) => item.document_id === publicDocHttp.payload.document_id
  ), false);
  const restrictedDocHttp = await call(env, '/api/app/archive-verification/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-doc-000000003',
      archive_id: archiveHttp.payload.archive_id,
      public_reference: 'restricted-ledger-http',
      title: 'Restricted ledger page',
      provenance_summary: 'Restricted provenance.',
      access_class: 'RESTRICTED',
      source_image_hash: archiveChecksum
    }
  });
  assert.equal((await call(
    env,
    `/api/app/archive-verification/document?document_id=${restrictedDocHttp.payload.document_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/archive-verification/documents?archive_id=${archiveHttp.payload.archive_id}&q=Charter`,
    {token: buyer.token}
  )).payload.items.some((item) => item.document_id === restrictedDocHttp.payload.document_id), false);
  const archiveSegmentHttp = await call(env, '/api/app/archive-verification/segments', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-seg-000000001',
      document_id: publicDocHttp.payload.document_id,
      region_label: 'page-1',
      method_label: 'OCR',
      text_summary: 'Draft OCR text awaiting human verification.',
      uncertainty_note: 'Low confidence on damaged letters.',
      source_image_hash: archiveChecksum
    }
  });
  assert.equal(archiveSegmentHttp.response.status, 201);
  assert.equal(archiveSegmentHttp.payload.publishable, false);
  assert.equal((await call(
    env,
    `/api/app/archive-verification/segment?segment_id=${archiveSegmentHttp.payload.segment_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-verification/verify', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-rev-000000005',
      segment_id: archiveSegmentHttp.payload.segment_id,
      rationale: 'OCR remains unpublished until a human checks it.',
      human_verified: false
    }
  })).response.status, 400);
  const archiveReviewHttp = await call(env, '/api/app/archive-verification/verify', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-rev-000000001',
      segment_id: archiveSegmentHttp.payload.segment_id,
      rationale: 'A palaeographer confirmed the damaged letters against the source checksum.',
      human_verified: true
    }
  });
  assert.equal(archiveReviewHttp.response.status, 201);
  assert.equal(archiveReviewHttp.payload.publishable, true);
  const verifiedSegmentHttp = await call(
    env,
    `/api/app/archive-verification/segment?segment_id=${archiveSegmentHttp.payload.segment_id}`,
    {token: buyer.token}
  );
  assert.equal(verifiedSegmentHttp.payload.text_summary.includes('OCR'), true);
  assert.equal('text_summary' in (await call(env, '/api/app/archive-verification/segments', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/archive-verification/review?review_id=${archiveReviewHttp.payload.review_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-verification/inconsistencies', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-inc-000000005',
      document_id: publicDocHttp.payload.document_id,
      left_assertion_summary: 'The charter names one donor.',
      right_assertion_summary: 'A later copy names a second donor.',
      uncertainty_note: 'Copy date is uncertain.',
      presented_as_fact: true
    }
  })).response.status, 400);
  const archiveInconsistencyHttp = await call(env, '/api/app/archive-verification/inconsistencies', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-inc-000000001',
      document_id: publicDocHttp.payload.document_id,
      left_assertion_summary: 'The charter names one donor.',
      right_assertion_summary: 'A later copy names a second donor.',
      uncertainty_note: 'Copy date is uncertain.'
    }
  });
  assert.equal(archiveInconsistencyHttp.response.status, 201);
  assert.equal(archiveInconsistencyHttp.payload.presented_as_fact, false);
  const inconsistencyHttpDetail = await call(
    env,
    `/api/app/archive-verification/inconsistency?inconsistency_id=${archiveInconsistencyHttp.payload.inconsistency_id}`,
    {token: buyer.token}
  );
  assert.equal(inconsistencyHttpDetail.payload.uncertainty_note.includes('uncertain'), true);
  const classifiedHttp = await call(env, '/api/app/archive-verification/classify', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-cls-000000001',
      inconsistency_id: archiveInconsistencyHttp.payload.inconsistency_id,
      decision: 'CLASSIFY',
      rationale: 'The later copy is a scribal variant, not a second donation.'
    }
  });
  assert.equal(classifiedHttp.response.status, 201);
  assert.equal(classifiedHttp.payload.presented_as_fact, false);
  assert.equal((await call(
    env,
    `/api/app/archive-verification/archive?archive_id=${archiveHttp.payload.archive_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/archive-verification/archives', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-arc-000000008',
      public_slug: 'photo-refused-archive',
      title: 'Photos are refused.',
      holding_summary: 'Photos are refused.',
      photo: 'archive.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/archive-verification/archive', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/archive-verification/archive?archive_id=eav-arc-missing-archive-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-verification/archives?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-arc-000000010',
      public_slug: 'extra-query-archive',
      title: 'Extra query is refused.',
      holding_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-verification/segments?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eav-seg-000000006',
      document_id: publicDocHttp.payload.document_id,
      region_label: 'page-2',
      method_label: 'HUMAN',
      text_summary: 'Extra query is refused.',
      uncertainty_note: 'Extra query is refused.',
      source_image_hash: archiveChecksum
    }
  })).response.status, 404);
  const vacantHeritageHttp = await call(env, '/api/app/heritage-preservation/sites', {token: buyer.token});
  assert.equal(vacantHeritageHttp.response.status, 200);
  assert.equal(vacantHeritageHttp.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-sit-000000002',
      public_slug: 'demo-basilica-http',
      title: 'Demo basilica',
      site_type: 'Basilica',
      provenance_summary: 'Verified custodian record for the HTTP wrap.',
      location_class: 'RESTRICTED',
      restricted_location_note: 'Exact pin withheld.',
      status: 'VERIFIED',
      verified: true
    }
  })).response.status, 403);
  const draftHeritageHttp = await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000002',
      public_slug: 'draft-chapel-http',
      title: 'Draft chapel HTTP',
      site_type: 'Chapel',
      provenance_summary: 'Draft only and unpublished.',
      location_class: 'PUBLIC_APPROXIMATE',
      public_location_summary: 'Town center area',
      status: 'DRAFT'
    }
  });
  assert.equal(draftHeritageHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/site?site_id=${draftHeritageHttp.payload.site_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000003',
      public_slug: 'unverified-basilica-http',
      title: 'Unverified basilica',
      site_type: 'Basilica',
      provenance_summary: 'Human verification is required.',
      location_class: 'PUBLIC_APPROXIMATE',
      public_location_summary: 'Town center area',
      status: 'VERIFIED'
    }
  })).response.status, 400);
  const heritageSiteHttp = await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000001',
      public_slug: 'demo-basilica-http',
      title: 'Demo basilica',
      site_type: 'Basilica',
      provenance_summary: 'Verified custodian record for the HTTP wrap.',
      location_class: 'RESTRICTED',
      restricted_location_note: 'Exact pin withheld.',
      status: 'VERIFIED',
      verified: true
    }
  });
  assert.equal(heritageSiteHttp.response.status, 201);
  assert.equal(heritageSiteHttp.payload.restricted_location_exposed, false);
  const heritageSiteGet = await call(
    env,
    `/api/app/heritage-preservation/site?site_id=${heritageSiteHttp.payload.site_id}`,
    {token: buyer.token}
  );
  assert.equal(heritageSiteGet.response.status, 200);
  assert.equal(heritageSiteGet.payload.provenance_summary.includes('custodian'), true);
  const heritageSiteReplay = await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000001',
      public_slug: 'demo-basilica-http',
      title: 'Demo basilica',
      site_type: 'Basilica',
      provenance_summary: 'Verified custodian record for the HTTP wrap.',
      location_class: 'RESTRICTED',
      restricted_location_note: 'Exact pin withheld.',
      status: 'VERIFIED',
      verified: true
    }
  });
  assert.equal(heritageSiteReplay.response.status, 200);
  assert.equal(heritageSiteReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/heritage-preservation/artifacts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-art-000000002',
      site_id: heritageSiteHttp.payload.site_id,
      public_slug: 'altar-piece-http',
      title: 'Altar piece',
      custody_summary: 'On-site custody.',
      status: 'VERIFIED',
      verified: true
    }
  })).response.status, 403);
  const heritageArtifactHttp = await call(env, '/api/app/heritage-preservation/artifacts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-art-000000001',
      site_id: heritageSiteHttp.payload.site_id,
      public_slug: 'altar-piece-http',
      title: 'Altar piece',
      custody_summary: 'On-site custody.',
      status: 'VERIFIED',
      verified: true
    }
  });
  assert.equal(heritageArtifactHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/artifact?artifact_id=${heritageArtifactHttp.payload.artifact_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(env, '/api/app/heritage-preservation/needs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-need-000000002',
      site_id: heritageSiteHttp.payload.site_id,
      artifact_id: heritageArtifactHttp.payload.artifact_id,
      need_summary: 'Auto treat now.',
      treatment_by_model: true
    }
  })).response.status, 400);
  const heritageNeedHttp = await call(env, '/api/app/heritage-preservation/needs', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-need-000000001',
      site_id: heritageSiteHttp.payload.site_id,
      artifact_id: heritageArtifactHttp.payload.artifact_id,
      need_summary: 'Moisture observed near base; request human assessment.'
    }
  });
  assert.equal(heritageNeedHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/need?need_id=${heritageNeedHttp.payload.need_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(env, '/api/app/heritage-preservation/transition', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-trn-000000002',
      need_id: heritageNeedHttp.payload.need_id,
      to_status: 'TRIAGED',
      rationale: 'Buyer triage is refused.'
    }
  })).response.status, 403);
  const heritageTransitionHttp = await call(env, '/api/app/heritage-preservation/transition', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-trn-000000001',
      need_id: heritageNeedHttp.payload.need_id,
      to_status: 'TRIAGED',
      rationale: 'Assigned to a qualified conservator for assessment.'
    }
  });
  assert.equal(heritageTransitionHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/transition?transition_id=${heritageTransitionHttp.payload.transition_id}`,
    {token: ownerToken}
  )).response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/transition?transition_id=${heritageTransitionHttp.payload.transition_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/heritage-preservation/inventories', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-inv-000000002',
      site_id: heritageSiteHttp.payload.site_id,
      run_label: '2026 annual count',
      snapshot_at: 1734000001
    }
  })).response.status, 403);
  const heritageRunHttp = await call(env, '/api/app/heritage-preservation/inventories', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-inv-000000001',
      site_id: heritageSiteHttp.payload.site_id,
      run_label: '2026 annual count',
      snapshot_at: 1734000001
    }
  });
  assert.equal(heritageRunHttp.response.status, 201);
  assert.equal(heritageRunHttp.payload.rewritten, false);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/inventory?run_id=${heritageRunHttp.payload.run_id}`,
    {token: buyer.token}
  )).response.status, 200);
  const heritageEntryHttp = await call(env, '/api/app/heritage-preservation/entries', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-ent-000000001',
      run_id: heritageRunHttp.payload.run_id,
      artifact_id: heritageArtifactHttp.payload.artifact_id,
      custody_state: 'PRESENT',
      note_summary: 'Counted in place.'
    }
  });
  assert.equal(heritageEntryHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/entry?entry_id=${heritageEntryHttp.payload.entry_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/heritage-preservation/site?site_id=${heritageSiteHttp.payload.site_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/heritage-preservation/sites', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000008',
      public_slug: 'photo-refused-site-http',
      title: 'Photos are refused.',
      site_type: 'Chapel',
      provenance_summary: 'Photos are refused.',
      location_class: 'PUBLIC_APPROXIMATE',
      public_location_summary: 'Town center area',
      photo: 'site.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/heritage-preservation/site', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/heritage-preservation/site?site_id=her-sit-missing-site-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/heritage-preservation/sites?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-her-sit-000000010',
      public_slug: 'extra-query-site-http',
      title: 'Extra query is refused.',
      site_type: 'Chapel',
      provenance_summary: 'Extra query is refused.',
      location_class: 'PUBLIC_APPROXIMATE',
      public_location_summary: 'Town center area'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/heritage-preservation/needs?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-her-need-000000006',
      site_id: heritageSiteHttp.payload.site_id,
      artifact_id: heritageArtifactHttp.payload.artifact_id,
      need_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantCurialHttp = await call(env, '/api/app/curial-drafting/matters', {token: buyer.token});
  assert.equal(vacantCurialHttp.response.status, 200);
  assert.equal(vacantCurialHttp.payload.state, 'empty');
  assert.equal((await call(env, '/api/app/curial-drafting/matters', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cdw-mat-000000002',
      public_slug: 'demo-rescript-http',
      title: 'HTTP rescript matter',
      jurisdiction_label: 'Demo diocese'
    }
  })).response.status, 403);
  const curialMatterHttp = await call(env, '/api/app/curial-drafting/matters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-mat-000000001',
      public_slug: 'demo-rescript-http',
      title: 'HTTP rescript matter',
      jurisdiction_label: 'Demo diocese'
    }
  });
  assert.equal(curialMatterHttp.response.status, 201);
  assert.equal(curialMatterHttp.payload.represented_as_issued, false);
  const curialMatterGet = await call(
    env,
    `/api/app/curial-drafting/matter?matter_id=${curialMatterHttp.payload.matter_id}`,
    {token: buyer.token}
  );
  assert.equal(curialMatterGet.response.status, 200);
  assert.equal(curialMatterGet.payload.jurisdiction_label.includes('diocese'), true);
  const curialMatterReplay = await call(env, '/api/app/curial-drafting/matters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-mat-000000001',
      public_slug: 'demo-rescript-http',
      title: 'HTTP rescript matter',
      jurisdiction_label: 'Demo diocese'
    }
  });
  assert.equal(curialMatterReplay.response.status, 200);
  assert.equal(curialMatterReplay.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/curial-drafting/drafts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-dft-000000002',
      matter_id: curialMatterHttp.payload.matter_id,
      title: 'Issued draft',
      body_summary: 'Pretend this is issued.',
      represented_as_issued: true
    }
  })).response.status, 400);
  const curialDraftHttp = await call(env, '/api/app/curial-drafting/drafts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-dft-000000001',
      matter_id: curialMatterHttp.payload.matter_id,
      title: 'Working draft',
      body_summary: 'Initial structured draft text.'
    }
  });
  assert.equal(curialDraftHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/curial-drafting/draft?draft_id=${curialDraftHttp.payload.draft_id}`,
    {token: buyer.token}
  )).response.status, 200);
  const curialRevisionHttp = await call(env, '/api/app/curial-drafting/revisions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-rev-000000001',
      draft_id: curialDraftHttp.payload.draft_id,
      body_summary: 'Second immutable revision.'
    }
  });
  assert.equal(curialRevisionHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/curial-drafting/revision?revision_id=${curialRevisionHttp.payload.revision_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(env, '/api/app/curial-drafting/precedents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-pre-000000002',
      public_slug: 'binding-case-http',
      title: 'Binding case',
      issuer_label: 'Issuer',
      jurisdiction_label: 'Demo',
      effective_status: 'EFFECTIVE',
      snippet_summary: 'Snippet',
      binding_determination: true
    }
  })).response.status, 400);
  const curialPrecedentHttp = await call(env, '/api/app/curial-drafting/precedents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-pre-000000001',
      public_slug: 'demo-precedent-http',
      title: 'HTTP rescript precedent',
      issuer_label: 'Holy See demo',
      jurisdiction_label: 'Universal',
      effective_status: 'EFFECTIVE',
      snippet_summary: 'Exact snippet with source locator.'
    }
  });
  assert.equal(curialPrecedentHttp.response.status, 201);
  const curialSearchHttp = await call(env, '/api/app/curial-drafting/precedents?q=HTTP', {token: buyer.token});
  assert.equal(curialSearchHttp.response.status, 200);
  assert.equal(curialSearchHttp.payload.items.some((row) => row.precedent_id === curialPrecedentHttp.payload.precedent_id), true);
  const curialFindingHttp = await call(env, '/api/app/curial-drafting/findings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-fnd-000000001',
      draft_id: curialDraftHttp.payload.draft_id,
      finding_type: 'CITATION',
      finding_summary: 'Citation may be outdated.',
      evidence_summary: 'Compared against published corpus version.'
    }
  });
  assert.equal(curialFindingHttp.response.status, 201);
  assert.equal((await call(
    env,
    `/api/app/curial-drafting/finding?finding_id=${curialFindingHttp.payload.finding_id}`,
    {token: buyer.token}
  )).response.status, 200);
  assert.equal((await call(env, '/api/app/curial-drafting/resolve', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-cdw-res-000000002',
      finding_id: curialFindingHttp.payload.finding_id,
      status: 'DISMISSED'
    }
  })).response.status, 403);
  const curialResolvedHttp = await call(env, '/api/app/curial-drafting/resolve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-res-000000001',
      finding_id: curialFindingHttp.payload.finding_id,
      status: 'DISMISSED'
    }
  });
  assert.equal(curialResolvedHttp.response.status, 201);
  assert.equal(curialResolvedHttp.payload.status, 'DISMISSED');
  assert.equal((await call(
    env,
    `/api/app/curial-drafting/matter?matter_id=${curialMatterHttp.payload.matter_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/curial-drafting/matters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-mat-000000008',
      public_slug: 'photo-refused-matter',
      title: 'Photos are refused.',
      jurisdiction_label: 'Demo diocese',
      photo: 'matter.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/curial-drafting/matter', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/curial-drafting/matter?matter_id=cdw-mat-missing-matter-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/curial-drafting/matters?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-mat-000000010',
      public_slug: 'extra-query-matter',
      title: 'Extra query is refused.',
      jurisdiction_label: 'Demo diocese'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/curial-drafting/findings?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-cdw-fnd-000000006',
      draft_id: curialDraftHttp.payload.draft_id,
      finding_type: 'TERMINOLOGY',
      finding_summary: 'Extra query is refused.',
      evidence_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantRightsHttp = await call(env, '/api/app/archive-rights/works', {token: buyer.token});
  assert.equal(vacantRightsHttp.response.status, 200);
  assert.equal(vacantRightsHttp.payload.state, 'empty');
  assert.equal(vacantRightsHttp.payload.legal_ownership_claimed, false);
  assert.equal((await call(env, '/api/app/archive-rights/works', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-rgt-wrk-000000002',
      public_slug: 'demo-manuscript-http',
      title: 'HTTP manuscript',
      work_type: 'manuscript',
      creator_label: 'Unknown scribe'
    }
  })).response.status, 403);
  const rightsWorkHttp = await call(env, '/api/app/archive-rights/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-wrk-000000001',
      public_slug: 'demo-manuscript-http',
      title: 'HTTP manuscript',
      work_type: 'manuscript',
      creator_label: 'Unknown scribe'
    }
  });
  assert.equal(rightsWorkHttp.response.status, 201);
  assert.equal(rightsWorkHttp.payload.legal_ownership_claimed, false);
  const rightsWorkReplay = await call(env, '/api/app/archive-rights/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-wrk-000000001',
      public_slug: 'demo-manuscript-http',
      title: 'HTTP manuscript',
      work_type: 'manuscript',
      creator_label: 'Unknown scribe'
    }
  });
  assert.equal(rightsWorkReplay.response.status, 200);
  assert.equal(rightsWorkReplay.payload.idempotent, true);
  const rightsWorkGet = await call(
    env,
    `/api/app/archive-rights/work?work_id=${rightsWorkHttp.payload.work_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsWorkGet.response.status, 200);
  assert.equal(rightsWorkGet.payload.creator_label, 'Unknown scribe');
  assert.equal('creator_label' in (await call(env, '/api/app/archive-rights/works', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/archive-rights/assertions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-own-000000002',
      work_id: rightsWorkHttp.payload.work_id,
      candidate_owner_label: 'Diocese demo',
      right_type: 'reproduction',
      basis_summary: 'Candidate chain of custody.',
      legal_ownership_claimed: true
    }
  })).response.status, 400);
  const rightsAssertionHttp = await call(env, '/api/app/archive-rights/assertions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-own-000000001',
      work_id: rightsWorkHttp.payload.work_id,
      candidate_owner_label: 'Diocese demo',
      right_type: 'reproduction',
      basis_summary: 'Candidate chain of custody.'
    }
  });
  assert.equal(rightsAssertionHttp.response.status, 201);
  const rightsAssertionGet = await call(
    env,
    `/api/app/archive-rights/assertion?assertion_id=${rightsAssertionHttp.payload.assertion_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsAssertionGet.payload.basis_summary.includes('custody'), true);
  const rightsEvidenceHttp = await call(env, '/api/app/archive-rights/evidence', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-evd-000000001',
      assertion_id: rightsAssertionHttp.payload.assertion_id,
      evidence_summary: 'Catalog card cites diocesan holding.',
      source_citation: 'Archive register folio 12.',
      reliability_note: 'Secondary catalog note.'
    }
  });
  assert.equal(rightsEvidenceHttp.response.status, 201);
  const rightsEvidenceGet = await call(
    env,
    `/api/app/archive-rights/record?evidence_id=${rightsEvidenceHttp.payload.evidence_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsEvidenceGet.payload.evidence_summary.includes('Catalog'), true);
  const rightsReviewHttp = await call(env, '/api/app/archive-rights/review', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-rev-000000001',
      assertion_id: rightsAssertionHttp.payload.assertion_id,
      status: 'DISPUTED'
    }
  });
  assert.equal(rightsReviewHttp.response.status, 201);
  assert.equal(rightsReviewHttp.payload.status, 'DISPUTED');
  const rightsPermissionHttp = await call(env, '/api/app/archive-rights/permissions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-prm-000000001',
      work_id: rightsWorkHttp.payload.work_id,
      intended_use_summary: 'Exhibit a facsimile in a parish hall.',
      territory_label: 'US-NY',
      term_label: 'one-time',
      media_label: 'print',
      audience_label: 'parish'
    }
  });
  assert.equal(rightsPermissionHttp.response.status, 201);
  assert.equal(rightsPermissionHttp.payload.live_email, false);
  const rightsPermissionGet = await call(
    env,
    `/api/app/archive-rights/permission?permission_request_id=${rightsPermissionHttp.payload.permission_request_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsPermissionGet.payload.intended_use_summary.includes('facsimile'), true);
  const rightsMessageHttp = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-msg-000000001',
      permission_request_id: rightsPermissionHttp.payload.permission_request_id,
      message_summary: 'Please confirm the exhibit date.'
    }
  });
  assert.equal(rightsMessageHttp.response.status, 201);
  const rightsMessageGet = await call(
    env,
    `/api/app/archive-rights/message?message_id=${rightsMessageHttp.payload.message_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsMessageGet.payload.message_summary.includes('exhibit'), true);
  const rightsDecideHttp = await call(env, '/api/app/archive-rights/decide', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-dec-000000001',
      permission_request_id: rightsPermissionHttp.payload.permission_request_id,
      status: 'GRANTED'
    }
  });
  assert.equal(rightsDecideHttp.response.status, 201);
  assert.equal(rightsDecideHttp.payload.status, 'GRANTED');
  const rightsLicenseHttp = await call(env, '/api/app/archive-rights/licenses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-lic-000000001',
      work_id: rightsWorkHttp.payload.work_id,
      title: 'Parish exhibit license',
      party_label: 'Demo parish'
    }
  });
  assert.equal(rightsLicenseHttp.response.status, 201);
  const rightsLicenseGet = await call(
    env,
    `/api/app/archive-rights/license?license_id=${rightsLicenseHttp.payload.license_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsLicenseGet.payload.party_label, 'Demo parish');
  const rightsTermHttp = await call(env, '/api/app/archive-rights/terms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-trm-000000001',
      license_id: rightsLicenseHttp.payload.license_id,
      term_summary: 'One-time parish exhibit of a facsimile.',
      restriction_class: 'ALLOWED',
      clause_citation: 'Clause 1.a'
    }
  });
  assert.equal(rightsTermHttp.response.status, 201);
  const rightsTermGet = await call(
    env,
    `/api/app/archive-rights/term?term_id=${rightsTermHttp.payload.term_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsTermGet.payload.term_summary.includes('facsimile'), true);
  assert.equal((await call(env, '/api/app/archive-rights/checks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-chk-000000002',
      license_id: rightsLicenseHttp.payload.license_id,
      proposed_use_summary: 'Exhibit a facsimile once.',
      legal_guarantee: true
    }
  })).response.status, 400);
  const rightsCheckHttp = await call(env, '/api/app/archive-rights/checks', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-chk-000000001',
      license_id: rightsLicenseHttp.payload.license_id,
      proposed_use_summary: 'Exhibit a facsimile once.'
    }
  });
  assert.equal(rightsCheckHttp.response.status, 201);
  assert.equal(rightsCheckHttp.payload.legal_guarantee, false);
  const rightsCheckGet = await call(
    env,
    `/api/app/archive-rights/check?use_check_id=${rightsCheckHttp.payload.use_check_id}`,
    {token: buyer.token}
  );
  assert.equal(rightsCheckGet.payload.proposed_use_summary.includes('facsimile'), true);
  assert.equal((await call(
    env,
    `/api/app/archive-rights/work?work_id=${rightsWorkHttp.payload.work_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/archive-rights/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-wrk-000000008',
      public_slug: 'photo-refused-work',
      title: 'Photos are refused.',
      work_type: 'manuscript',
      creator_label: 'Unknown scribe',
      photo: 'work.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/archive-rights/work', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/archive-rights/work?work_id=rgt-wrk-missing-work-000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-rights/works?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-wrk-000000010',
      public_slug: 'extra-query-work',
      title: 'Extra query is refused.',
      work_type: 'manuscript',
      creator_label: 'Unknown scribe'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/archive-rights/permissions?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-rgt-prm-000000006',
      work_id: rightsWorkHttp.payload.work_id,
      intended_use_summary: 'Extra query is refused.',
      territory_label: 'US-NY',
      term_label: 'one-time',
      media_label: 'print',
      audience_label: 'parish'
    }
  })).response.status, 404);
  const vacantDossierHttp = await call(env, '/api/app/appointment-dossiers/dossiers', {token: buyer.token});
  assert.equal(vacantDossierHttp.response.status, 200);
  assert.equal(vacantDossierHttp.payload.state, 'empty');
  assert.equal(vacantDossierHttp.payload.suitability_scored, false);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossiers', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-dos-doss-000000002',
      opaque_reference: 'opaque-http-0001',
      purpose_summary: 'Canonical appointment file',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossiers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doss-000000003',
      opaque_reference: 'opaque-http-0002',
      purpose_summary: 'Canonical appointment file',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese',
      suitability_scored: true
    }
  })).response.status, 400);
  const dossierHttp = await call(env, '/api/app/appointment-dossiers/dossiers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doss-000000001',
      opaque_reference: 'opaque-http-0001',
      purpose_summary: 'Canonical appointment file',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese'
    }
  });
  assert.equal(dossierHttp.response.status, 201);
  assert.equal(dossierHttp.payload.suitability_scored, false);
  const dossierReplay = await call(env, '/api/app/appointment-dossiers/dossiers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doss-000000001',
      opaque_reference: 'opaque-http-0001',
      purpose_summary: 'Canonical appointment file',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese'
    }
  });
  assert.equal(dossierReplay.response.status, 200);
  assert.equal(dossierReplay.payload.idempotent, true);
  const dossierGet = await call(
    env,
    `/api/app/appointment-dossiers/dossier?dossier_id=${dossierHttp.payload.dossier_id}`,
    {token: buyer.token}
  );
  assert.equal(dossierGet.payload.purpose_summary.includes('Canonical'), true);
  assert.equal('purpose_summary' in (await call(env, '/api/app/appointment-dossiers/dossiers', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/appointment-dossiers/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doc-000000002',
      dossier_id: dossierHttp.payload.dossier_id,
      document_class: 'curriculum-vitae',
      provenance_summary: 'Coordinator catalog note.',
      object_key: 'private/dossiers/demo/cv-v1.pdf'
    }
  })).response.status, 400);
  const documentHttp = await call(env, '/api/app/appointment-dossiers/documents', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doc-000000001',
      dossier_id: dossierHttp.payload.dossier_id,
      document_class: 'curriculum-vitae',
      provenance_summary: 'Coordinator catalog note.'
    }
  });
  assert.equal(documentHttp.response.status, 201);
  assert.equal(documentHttp.payload.file_uploaded, false);
  const documentGet = await call(
    env,
    `/api/app/appointment-dossiers/document?document_id=${documentHttp.payload.document_id}`,
    {token: buyer.token}
  );
  assert.equal(documentGet.payload.provenance_summary.includes('catalog'), true);
  const grantHttp = await call(env, '/api/app/appointment-dossiers/grants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-grn-000000001',
      dossier_id: dossierHttp.payload.dossier_id,
      grantee_subject: 'reviewer-subject-0001',
      grant_scope: 'REVIEWER'
    }
  });
  assert.equal(grantHttp.response.status, 201);
  const grantGet = await call(
    env,
    `/api/app/appointment-dossiers/grant?grant_id=${grantHttp.payload.grant_id}`,
    {token: buyer.token}
  );
  assert.equal(grantGet.payload.grant_scope, 'REVIEWER');
  const setHttp = await call(env, '/api/app/appointment-dossiers/requirement-sets', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-req-000000001',
      public_slug: 'demo-set-http',
      title: 'HTTP requirement set',
      process_type_label: 'Diocesan appointment',
      human_approved: true
    }
  });
  assert.equal(setHttp.response.status, 201);
  const setGet = await call(
    env,
    `/api/app/appointment-dossiers/requirement-set?requirement_set_id=${setHttp.payload.requirement_set_id}`,
    {token: buyer.token}
  );
  assert.equal(setGet.payload.process_type_label.includes('Diocesan'), true);
  assert.equal((await call(env, '/api/app/appointment-dossiers/findings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-fnd-000000002',
      dossier_id: dossierHttp.payload.dossier_id,
      requirement_set_id: setHttp.payload.requirement_set_id,
      document_class: 'medical-clearance',
      finding_status: 'MISSING',
      evidence_summary: 'Not on file.',
      suitability_inferred: true
    }
  })).response.status, 400);
  const findingHttp = await call(env, '/api/app/appointment-dossiers/findings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-fnd-000000001',
      dossier_id: dossierHttp.payload.dossier_id,
      requirement_set_id: setHttp.payload.requirement_set_id,
      document_class: 'medical-clearance',
      finding_status: 'MISSING',
      evidence_summary: 'Not on file.'
    }
  });
  assert.equal(findingHttp.response.status, 201);
  assert.equal(findingHttp.payload.suitability_inferred, false);
  const findingGet = await call(
    env,
    `/api/app/appointment-dossiers/finding?finding_id=${findingHttp.payload.finding_id}`,
    {token: buyer.token}
  );
  assert.equal(findingGet.payload.evidence_summary.includes('Not on file'), true);
  const stageHttp = await call(env, '/api/app/appointment-dossiers/stages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-stg-000000001',
      dossier_id: dossierHttp.payload.dossier_id,
      stage_label: 'Canonical review',
      due_at_label: '2026-12-20',
      assignee_subject: 'reviewer-subject-0001'
    }
  });
  assert.equal(stageHttp.response.status, 201);
  assert.equal(stageHttp.payload.conclusion_exposed, false);
  const stageGet = await call(
    env,
    `/api/app/appointment-dossiers/stage?stage_id=${stageHttp.payload.stage_id}`,
    {token: buyer.token}
  );
  assert.equal(stageGet.payload.due_at_label, '2026-12-20');
  const transitionHttp = await call(env, '/api/app/appointment-dossiers/transitions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-trn-000000001',
      stage_id: stageHttp.payload.stage_id,
      to_status: 'IN_REVIEW',
      actor_subject: 'reviewer-subject-0001',
      reason_summary: 'Reviewer opened the assigned packet.'
    }
  });
  assert.equal(transitionHttp.response.status, 201);
  const transitionGet = await call(
    env,
    `/api/app/appointment-dossiers/transition?transition_id=${transitionHttp.payload.transition_id}`,
    {token: buyer.token}
  );
  assert.equal(transitionGet.payload.reason_summary.includes('packet'), true);
  const queueHttp = await call(env, '/api/app/appointment-dossiers/queue', {token: ownerToken});
  assert.equal(queueHttp.response.status, 200);
  assert.equal(queueHttp.payload.items.some((row) => row.stage_id === stageHttp.payload.stage_id), true);
  assert.equal((await call(
    env,
    `/api/app/appointment-dossiers/dossier?dossier_id=${dossierHttp.payload.dossier_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossiers', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doss-000000008',
      opaque_reference: 'photo-refused-doss',
      purpose_summary: 'Photos are refused.',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese',
      photo: 'dossier.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossier', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossier?dossier_id=dos-doss-missing-dossier-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/appointment-dossiers/dossiers?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-doss-000000010',
      opaque_reference: 'extra-query-doss',
      purpose_summary: 'Extra query is refused.',
      process_type_label: 'Diocesan appointment',
      classification_label: 'Restricted',
      competent_authority_label: 'Demo diocese'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/appointment-dossiers/findings?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-dos-fnd-000000006',
      dossier_id: dossierHttp.payload.dossier_id,
      requirement_set_id: setHttp.payload.requirement_set_id,
      document_class: 'medical-clearance',
      finding_status: 'PRESENT',
      evidence_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantConsultationHttp = await call(env, '/api/app/synodal-consultation/consultations', {token: buyer.token});
  assert.equal(vacantConsultationHttp.response.status, 200);
  assert.equal(vacantConsultationHttp.payload.state, 'empty');
  assert.equal(vacantConsultationHttp.payload.ai_final_conclusion, false);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultations', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-syn-con-000000002',
      public_slug: 'demo-synod-http',
      title: 'HTTP synodal consultation',
      purpose_summary: 'Collect parish feedback on pastoral priorities.',
      participation_mode: 'INVITED'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-con-000000003',
      public_slug: 'demo-synod-http',
      title: 'HTTP synodal consultation',
      purpose_summary: 'Collect parish feedback on pastoral priorities.',
      participation_mode: 'INVITED',
      faith_inferred: true
    }
  })).response.status, 400);
  const consultationHttp = await call(env, '/api/app/synodal-consultation/consultations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-con-000000001',
      public_slug: 'demo-synod-http',
      title: 'HTTP synodal consultation',
      purpose_summary: 'Collect parish feedback on pastoral priorities.',
      participation_mode: 'INVITED'
    }
  });
  assert.equal(consultationHttp.response.status, 201);
  assert.equal(consultationHttp.payload.faith_inferred, false);
  const consultationReplay = await call(env, '/api/app/synodal-consultation/consultations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-con-000000001',
      public_slug: 'demo-synod-http',
      title: 'HTTP synodal consultation',
      purpose_summary: 'Collect parish feedback on pastoral priorities.',
      participation_mode: 'INVITED'
    }
  });
  assert.equal(consultationReplay.response.status, 200);
  assert.equal(consultationReplay.payload.idempotent, true);
  const consultationGet = await call(
    env,
    `/api/app/synodal-consultation/consultation?consultation_id=${consultationHttp.payload.consultation_id}`,
    {token: buyer.token}
  );
  assert.equal(consultationGet.payload.purpose_summary.includes('pastoral'), true);
  assert.equal('purpose_summary' in (await call(env, '/api/app/synodal-consultation/consultations', {token: buyer.token})).payload.items[0], false);
  const grantSynodHttp = await call(env, '/api/app/synodal-consultation/grants', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-grn-000000001',
      consultation_id: consultationHttp.payload.consultation_id,
      participant_subject: 'participant-subject-0001'
    }
  });
  assert.equal(grantSynodHttp.response.status, 201);
  assert.equal('participant_subject' in grantSynodHttp.payload, false);
  const grantSynodGet = await call(
    env,
    `/api/app/synodal-consultation/grant?grant_id=${grantSynodHttp.payload.grant_id}`,
    {token: buyer.token}
  );
  assert.equal(grantSynodGet.payload.self, true);
  const responseHttp = await call(env, '/api/app/synodal-consultation/responses', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-rsp-000000001',
      consultation_id: consultationHttp.payload.consultation_id,
      participant_subject: 'participant-subject-0001',
      answer_summary: 'Prioritize family formation and accessibility.',
      privacy_choice: 'PSEUDONYMOUS'
    }
  });
  assert.equal(responseHttp.response.status, 201);
  const responseGet = await call(
    env,
    `/api/app/synodal-consultation/response?response_id=${responseHttp.payload.response_id}`,
    {token: buyer.token}
  );
  assert.equal(responseGet.payload.answer_summary.includes('accessibility'), true);
  const withdrawnHttp = await call(env, '/api/app/synodal-consultation/withdraw', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-wdr-000000001',
      response_id: responseHttp.payload.response_id
    }
  });
  assert.equal(withdrawnHttp.response.status, 201);
  assert.equal(withdrawnHttp.payload.status, 'WITHDRAWN');
  assert.equal((await call(env, '/api/app/synodal-consultation/materials', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-mat-000000002',
      consultation_id: consultationHttp.payload.consultation_id,
      public_slug: 'working-paper-http',
      title: 'Working paper',
      source_label: 'Diocese demo',
      language_tag: 'en',
      body_summary: 'Approved discussion text.',
      status: 'DRAFT'
    }
  })).response.status, 400);
  const materialHttp = await call(env, '/api/app/synodal-consultation/materials', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-mat-000000001',
      consultation_id: consultationHttp.payload.consultation_id,
      public_slug: 'working-paper-http',
      title: 'Working paper',
      source_label: 'Diocese demo',
      language_tag: 'en',
      body_summary: 'Approved discussion text.'
    }
  });
  assert.equal(materialHttp.response.status, 201);
  const materialGet = await call(
    env,
    `/api/app/synodal-consultation/material?material_id=${materialHttp.payload.material_id}`,
    {token: buyer.token}
  );
  assert.equal(materialGet.payload.body_summary.includes('Approved'), true);
  const progressHttp = await call(env, '/api/app/synodal-consultation/progress', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-prg-000000001',
      material_id: materialHttp.payload.material_id,
      participant_subject: 'participant-subject-0001',
      progress_percent: 100
    }
  });
  assert.equal(progressHttp.response.status, 201);
  const progressGet = await call(
    env,
    `/api/app/synodal-consultation/progress-record?progress_id=${progressHttp.payload.progress_id}`,
    {token: buyer.token}
  );
  assert.equal(progressGet.payload.progress_percent, 100);
  assert.equal((await call(env, '/api/app/synodal-consultation/synthesis', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-syn-000000002',
      consultation_id: consultationHttp.payload.consultation_id,
      method_summary: 'Theme coding with minority retention',
      coverage_summary: 'All submitted responses in scope',
      minority_themes_summary: 'Accessibility concerns retained',
      theme_label: 'Accessibility',
      ai_final_conclusion: true
    }
  })).response.status, 400);
  const synthesisHttp = await call(env, '/api/app/synodal-consultation/synthesis', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-syn-000000001',
      consultation_id: consultationHttp.payload.consultation_id,
      method_summary: 'Theme coding with minority retention',
      coverage_summary: 'All submitted responses in scope',
      minority_themes_summary: 'Accessibility concerns retained',
      theme_label: 'Accessibility'
    }
  });
  assert.equal(synthesisHttp.response.status, 201);
  assert.equal(synthesisHttp.payload.human_approved, false);
  const synthesisGet = await call(
    env,
    `/api/app/synodal-consultation/synthesis-run?synthesis_run_id=${synthesisHttp.payload.synthesis_run_id}`,
    {token: buyer.token}
  );
  assert.equal(synthesisGet.payload.method_summary.includes('Theme'), true);
  assert.equal((await call(env, '/api/app/synodal-consultation/approve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-apr-000000002',
      synthesis_run_id: synthesisHttp.payload.synthesis_run_id,
      human_approved: false
    }
  })).response.status, 400);
  const approvedHttp = await call(env, '/api/app/synodal-consultation/approve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-apr-000000001',
      synthesis_run_id: synthesisHttp.payload.synthesis_run_id,
      human_approved: true
    }
  });
  assert.equal(approvedHttp.response.status, 201);
  assert.equal(approvedHttp.payload.human_approved, true);
  assert.equal((await call(
    env,
    `/api/app/synodal-consultation/consultation?consultation_id=${consultationHttp.payload.consultation_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-con-000000008',
      public_slug: 'photo-refused-syn',
      title: 'Photos are refused.',
      purpose_summary: 'Photos are refused.',
      participation_mode: 'PUBLIC',
      photo: 'synod.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultation', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultation?consultation_id=syn-con-missing-consult-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/synodal-consultation/consultations?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-con-000000010',
      public_slug: 'extra-query-synod',
      title: 'Extra query is refused.',
      purpose_summary: 'Extra query is refused.',
      participation_mode: 'PUBLIC'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/synodal-consultation/synthesis?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-syn-syn-000000006',
      consultation_id: consultationHttp.payload.consultation_id,
      method_summary: 'Extra query is refused.',
      coverage_summary: 'Extra query is refused.',
      minority_themes_summary: 'Extra query is refused.',
      theme_label: 'Extra'
    }
  })).response.status, 404);
  const vacantCanonHttp = await call(env, '/api/app/canon-law/sources', {token: buyer.token});
  assert.equal(vacantCanonHttp.response.status, 200);
  assert.equal(vacantCanonHttp.payload.state, 'empty');
  assert.equal(vacantCanonHttp.payload.is_finding, false);
  assert.equal((await call(env, '/api/app/canon-law/sources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-can-src-000000002',
      public_slug: 'cic-http',
      title: 'Code of Canon Law HTTP',
      jurisdiction_label: 'Latin Church',
      version_label: '1983-demo'
    }
  })).response.status, 403);
  const canonSourceHttp = await call(env, '/api/app/canon-law/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-src-000000001',
      public_slug: 'cic-http',
      title: 'Code of Canon Law HTTP',
      jurisdiction_label: 'Latin Church',
      version_label: '1983-demo'
    }
  });
  assert.equal(canonSourceHttp.response.status, 201);
  assert.equal(canonSourceHttp.payload.legal_advice, false);
  const canonSourceReplay = await call(env, '/api/app/canon-law/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-src-000000001',
      public_slug: 'cic-http',
      title: 'Code of Canon Law HTTP',
      jurisdiction_label: 'Latin Church',
      version_label: '1983-demo'
    }
  });
  assert.equal(canonSourceReplay.response.status, 200);
  assert.equal(canonSourceReplay.payload.idempotent, true);
  const canonSourceGet = await call(
    env,
    `/api/app/canon-law/source?source_id=${canonSourceHttp.payload.source_id}`,
    {token: buyer.token}
  );
  assert.equal(canonSourceGet.payload.jurisdiction_label.includes('Latin'), true);
  assert.equal('jurisdiction_label' in (await call(env, '/api/app/canon-law/sources', {token: buyer.token})).payload.items[0], false);
  const canonProvisionHttp = await call(env, '/api/app/canon-law/provisions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-prv-000000001',
      source_id: canonSourceHttp.payload.source_id,
      citation_label: 'c. 515',
      topic_label: 'parish',
      snippet_summary: 'A parish is a certain community of the Christian faithful.'
    }
  });
  assert.equal(canonProvisionHttp.response.status, 201);
  const canonProvisionGet = await call(
    env,
    `/api/app/canon-law/provision?provision_id=${canonProvisionHttp.payload.provision_id}`,
    {token: buyer.token}
  );
  assert.equal(canonProvisionGet.payload.snippet_summary.includes('parish'), true);
  const canonSearchHttp = await call(env, '/api/app/canon-law/search', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-run-000000001',
      q: 'parish',
      jurisdiction_label: 'Latin Church'
    }
  });
  assert.equal(canonSearchHttp.response.status, 201);
  assert.equal(canonSearchHttp.payload.result_count, 1);
  const canonSearchGet = await call(
    env,
    `/api/app/canon-law/search-run?search_run_id=${canonSearchHttp.payload.search_run_id}`,
    {token: buyer.token}
  );
  assert.equal(canonSearchGet.payload.query_text, 'parish');
  const licensedHttp = await call(env, '/api/app/canon-law/jurisprudence', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-jur-000000001',
      public_slug: 'licensed-http',
      tribunal_label: 'Demo Rota',
      decision_date_label: '2020-01-15',
      procedural_posture: 'definitive sentence summary',
      stable_locator: 'rota-http-2020-001',
      treatment_summary: 'Licensed summary only.',
      access_class: 'LICENSED'
    }
  });
  assert.equal(licensedHttp.response.status, 201);
  const privateHttp = await call(env, '/api/app/canon-law/jurisprudence', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-jur-000000002',
      public_slug: 'private-http',
      tribunal_label: 'Local tribunal',
      decision_date_label: '2021-03-01',
      procedural_posture: 'interlocutory',
      stable_locator: 'private-http-001',
      treatment_summary: 'Compartmented private decision.',
      access_class: 'PRIVATE'
    }
  });
  assert.equal(privateHttp.response.status, 201);
  assert.equal(privateHttp.payload.status, 'COMPARTMENTED');
  assert.equal((await call(
    env,
    `/api/app/canon-law/decision?jurisprudence_id=${privateHttp.payload.jurisprudence_id}`,
    {token: buyer.token}
  )).response.status, 404);
  const licensedGet = await call(
    env,
    `/api/app/canon-law/decision?jurisprudence_id=${licensedHttp.payload.jurisprudence_id}`,
    {token: buyer.token}
  );
  assert.equal(licensedGet.payload.treatment_summary.includes('Licensed'), true);
  const canonMatterHttp = await call(env, '/api/app/canon-law/matters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-mat-000000001',
      public_slug: 'demo-matter-http',
      title: 'HTTP compliance review',
      document_version_label: 'v1'
    }
  });
  assert.equal(canonMatterHttp.response.status, 201);
  const canonMatterGet = await call(
    env,
    `/api/app/canon-law/matter?matter_id=${canonMatterHttp.payload.matter_id}`,
    {token: buyer.token}
  );
  assert.equal(canonMatterGet.payload.document_version_label, 'v1');
  assert.equal((await call(env, '/api/app/canon-law/flags', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-flg-000000002',
      matter_id: canonMatterHttp.payload.matter_id,
      issue_summary: 'Potential parish-statute mismatch',
      evidence_summary: 'Compared against c. 515 snippet',
      is_finding: true
    }
  })).response.status, 400);
  const canonFlagHttp = await call(env, '/api/app/canon-law/flags', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-flg-000000001',
      matter_id: canonMatterHttp.payload.matter_id,
      issue_summary: 'Potential parish-statute mismatch',
      evidence_summary: 'Compared against c. 515 snippet'
    }
  });
  assert.equal(canonFlagHttp.response.status, 201);
  assert.equal(canonFlagHttp.payload.is_finding, false);
  const canonFlagGet = await call(
    env,
    `/api/app/canon-law/flag?flag_id=${canonFlagHttp.payload.flag_id}`,
    {token: buyer.token}
  );
  assert.equal(canonFlagGet.payload.evidence_summary.includes('515'), true);
  const canonDisposedHttp = await call(env, '/api/app/canon-law/dispose', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-dsp-000000001',
      flag_id: canonFlagHttp.payload.flag_id,
      status: 'DISMISSED'
    }
  });
  assert.equal(canonDisposedHttp.response.status, 201);
  assert.equal(canonDisposedHttp.payload.status, 'DISMISSED');
  assert.equal((await call(
    env,
    `/api/app/canon-law/source?source_id=${canonSourceHttp.payload.source_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/canon-law/sources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-src-000000008',
      public_slug: 'photo-refused-can',
      title: 'Photos are refused.',
      jurisdiction_label: 'Latin Church',
      version_label: '1983-demo',
      photo: 'canon.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/canon-law/source', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/canon-law/source?source_id=can-src-missing-source-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/canon-law/sources?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-src-000000010',
      public_slug: 'extra-query-canon',
      title: 'Extra query is refused.',
      jurisdiction_label: 'Latin Church',
      version_label: '1983-demo'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/canon-law/flags?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-can-flg-000000006',
      matter_id: canonMatterHttp.payload.matter_id,
      issue_summary: 'Extra query is refused.',
      evidence_summary: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantHomilyHttp = await call(env, '/api/app/homily-research/editions', {token: buyer.token});
  assert.equal(vacantHomilyHttp.response.status, 200);
  assert.equal(vacantHomilyHttp.payload.state, 'empty');
  assert.equal(vacantHomilyHttp.payload.invented_or_conflated, false);
  assert.equal((await call(env, '/api/app/homily-research/editions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-hom-edt-000000002',
      public_slug: 'nabre-http',
      title: 'NABRE HTTP',
      language_tag: 'en'
    }
  })).response.status, 403);
  const editionHttp = await call(env, '/api/app/homily-research/editions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-edt-000000001',
      public_slug: 'nabre-http',
      title: 'NABRE HTTP',
      language_tag: 'en'
    }
  });
  assert.equal(editionHttp.response.status, 201);
  assert.equal(editionHttp.payload.invented_or_conflated, false);
  const editionReplay = await call(env, '/api/app/homily-research/editions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-edt-000000001',
      public_slug: 'nabre-http',
      title: 'NABRE HTTP',
      language_tag: 'en'
    }
  });
  assert.equal(editionReplay.response.status, 200);
  assert.equal(editionReplay.payload.idempotent, true);
  const editionGet = await call(
    env,
    `/api/app/homily-research/edition?edition_id=${editionHttp.payload.edition_id}`,
    {token: buyer.token}
  );
  assert.equal(editionGet.payload.language_tag, 'en');
  assert.equal('language_tag' in (await call(env, '/api/app/homily-research/editions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/homily-research/passages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-scp-000000002',
      edition_id: editionHttp.payload.edition_id,
      citation_label: 'Jn 1:1',
      verse_text: 'Invented text',
      source_link: 'https://example.test/jn1-http',
      invented_or_conflated: true
    }
  })).response.status, 400);
  const scriptureHttp = await call(env, '/api/app/homily-research/passages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-scp-000000001',
      edition_id: editionHttp.payload.edition_id,
      citation_label: 'Jn 1:1',
      lectionary_label: 'Christmas Day',
      verse_text: 'In the beginning was the Word.',
      source_link: 'https://example.test/jn1-http'
    }
  });
  assert.equal(scriptureHttp.response.status, 201);
  const scriptureGet = await call(
    env,
    `/api/app/homily-research/passage?passage_id=${scriptureHttp.payload.passage_id}`,
    {token: buyer.token}
  );
  assert.equal(scriptureGet.payload.verse_text.includes('Word'), true);
  const scriptureSearchHttp = await call(
    env,
    '/api/app/homily-research/scripture-search?q=Jn%201',
    {token: buyer.token}
  );
  assert.equal(scriptureSearchHttp.response.status, 200);
  assert.equal(scriptureSearchHttp.payload.items.length, 1);
  const workHttp = await call(env, '/api/app/homily-research/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-pat-000000001',
      public_slug: 'augustine-http',
      author_label: 'Augustine',
      title: 'Tractates on John HTTP',
      edition_label: 'Demo edition',
      translator_label: 'Demo translator',
      rights_class: 'PUBLIC_DOMAIN'
    }
  });
  assert.equal(workHttp.response.status, 201);
  const workGet = await call(
    env,
    `/api/app/homily-research/work?work_id=${workHttp.payload.work_id}`,
    {token: buyer.token}
  );
  assert.equal(workGet.payload.translator_label, 'Demo translator');
  const patristicHttp = await call(env, '/api/app/homily-research/patristic-passages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-pps-000000001',
      work_id: workHttp.payload.work_id,
      locator_label: 'Tractate 1.1',
      theme_label: 'Incarnation',
      passage_summary: 'Reflection on the Word made flesh.',
      qualification_note: 'Historical commentary, not magisterial text.'
    }
  });
  assert.equal(patristicHttp.response.status, 201);
  const patristicGet = await call(
    env,
    `/api/app/homily-research/patristic-passage?patristic_passage_id=${patristicHttp.payload.passage_id}`,
    {token: buyer.token}
  );
  assert.equal(patristicGet.payload.passage_summary.includes('Word'), true);
  const patristicsSearchHttp = await call(
    env,
    '/api/app/homily-research/patristics-search?q=Incarnation',
    {token: buyer.token}
  );
  assert.equal(patristicsSearchHttp.response.status, 200);
  assert.equal(patristicsSearchHttp.payload.items.length, 1);
  assert.equal((await call(env, '/api/app/homily-research/context', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-ctx-000000002',
      public_slug: 'demo-context-http',
      title: 'Historical setting',
      context_summary: 'First-century Judea',
      source_citation: 'Demo handbook',
      limitations_summary: 'Summary only',
      presented_as_doctrine: true,
      human_reviewed: true
    }
  })).response.status, 400);
  const contextHttp = await call(env, '/api/app/homily-research/context', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-ctx-000000001',
      public_slug: 'demo-context-http',
      title: 'Historical setting',
      context_summary: 'First-century Judea',
      source_citation: 'Demo handbook p. 12',
      limitations_summary: 'Interpretive assistance only',
      human_reviewed: true
    }
  });
  assert.equal(contextHttp.response.status, 201);
  assert.equal(contextHttp.payload.presented_as_doctrine, false);
  const contextGet = await call(
    env,
    `/api/app/homily-research/context-entry?context_entry_id=${contextHttp.payload.context_entry_id}`,
    {token: buyer.token}
  );
  assert.equal(contextGet.payload.context_summary.includes('Judea'), true);
  const packetHttp = await call(env, '/api/app/homily-research/packets', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-pkt-000000001',
      public_slug: 'christmas-http',
      title: 'Christmas Day packet HTTP',
      scripture_passage_id: scriptureHttp.payload.passage_id,
      patristic_passage_id: patristicHttp.payload.passage_id,
      context_entry_id: contextHttp.payload.context_entry_id
    }
  });
  assert.equal(packetHttp.response.status, 201);
  assert.equal(packetHttp.payload.presented_as_doctrine, false);
  const packetGet = await call(
    env,
    `/api/app/homily-research/packet?packet_id=${packetHttp.payload.packet_id}`,
    {token: buyer.token}
  );
  assert.equal(packetGet.payload.scripture_passage_id, scriptureHttp.payload.passage_id);
  assert.equal((await call(
    env,
    `/api/app/homily-research/edition?edition_id=${editionHttp.payload.edition_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/homily-research/editions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-edt-000000008',
      public_slug: 'photo-refused-hom',
      title: 'Photos are refused.',
      language_tag: 'en',
      photo: 'homily.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/homily-research/edition', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/homily-research/edition?edition_id=hom-edt-missing-edition-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/homily-research/editions?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-edt-000000010',
      public_slug: 'extra-query-homily',
      title: 'Extra query is refused.',
      language_tag: 'en'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/homily-research/context?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-hom-ctx-000000006',
      public_slug: 'extra-context-http',
      title: 'Extra query is refused.',
      context_summary: 'Extra query is refused.',
      source_citation: 'Extra query is refused.',
      limitations_summary: 'Extra query is refused.',
      human_reviewed: true
    }
  })).response.status, 404);
  const vacantLiturgyHttp = await call(env, '/api/app/liturgical-rubrics/norms', {token: buyer.token});
  assert.equal(vacantLiturgyHttp.response.status, 200);
  assert.equal(vacantLiturgyHttp.payload.state, 'empty');
  assert.equal(vacantLiturgyHttp.payload.silent_jurisdiction, false);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/norms', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lit-nrm-000000002',
      public_slug: 'girm-http',
      title: 'GIRM HTTP excerpt',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      edition_label: '2011',
      authority_label: 'USCCB demo'
    }
  })).response.status, 403);
  const liturgyNormHttp = await call(env, '/api/app/liturgical-rubrics/norms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-nrm-000000001',
      public_slug: 'girm-http',
      title: 'GIRM HTTP excerpt',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      edition_label: '2011',
      authority_label: 'USCCB demo'
    }
  });
  assert.equal(liturgyNormHttp.response.status, 201);
  assert.equal(liturgyNormHttp.payload.silent_jurisdiction, false);
  const liturgyNormReplay = await call(env, '/api/app/liturgical-rubrics/norms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-nrm-000000001',
      public_slug: 'girm-http',
      title: 'GIRM HTTP excerpt',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      edition_label: '2011',
      authority_label: 'USCCB demo'
    }
  });
  assert.equal(liturgyNormReplay.response.status, 200);
  assert.equal(liturgyNormReplay.payload.idempotent, true);
  const liturgyNormGet = await call(
    env,
    `/api/app/liturgical-rubrics/norm?norm_id=${liturgyNormHttp.payload.norm_id}`,
    {token: buyer.token}
  );
  assert.equal(liturgyNormGet.payload.jurisdiction_label, 'United States');
  assert.equal('jurisdiction_label' in (await call(env, '/api/app/liturgical-rubrics/norms', {token: buyer.token})).payload.items[0], false);
  const liturgyPassageHttp = await call(env, '/api/app/liturgical-rubrics/passages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-rbc-000000001',
      norm_id: liturgyNormHttp.payload.norm_id,
      locator_label: 'n. 43',
      passage_summary: 'The faithful kneel after the Agnus Dei.',
      limitations_summary: 'Local adaptations may apply'
    }
  });
  assert.equal(liturgyPassageHttp.response.status, 201);
  const liturgyPassageGet = await call(
    env,
    `/api/app/liturgical-rubrics/passage?passage_id=${liturgyPassageHttp.payload.passage_id}`,
    {token: buyer.token}
  );
  assert.equal(liturgyPassageGet.payload.passage_summary.includes('kneel'), true);
  const liturgySearchHttp = await call(
    env,
    '/api/app/liturgical-rubrics/search?celebration_label=Sunday%20Mass&rite_label=Roman%20Rite&jurisdiction_label=United%20States',
    {token: buyer.token}
  );
  assert.equal(liturgySearchHttp.response.status, 200);
  assert.equal(liturgySearchHttp.payload.items.length, 1);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/applicability', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-app-000000002',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      date_label: '2026-12-06',
      silent_jurisdiction: true
    }
  })).response.status, 400);
  const liturgyRunHttp = await call(env, '/api/app/liturgical-rubrics/applicability', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-app-000000001',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      date_label: '2026-12-06'
    }
  });
  assert.equal(liturgyRunHttp.response.status, 201);
  assert.equal(liturgyRunHttp.payload.status, 'CANDIDATE');
  const liturgyRunGet = await call(
    env,
    `/api/app/liturgical-rubrics/run?applicability_run_id=${liturgyRunHttp.payload.applicability_run_id}`,
    {token: buyer.token}
  );
  assert.equal(liturgyRunGet.payload.date_label, '2026-12-06');
  const liturgyConfirmHttp = await call(env, '/api/app/liturgical-rubrics/confirm', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-cnf-000000001',
      applicability_run_id: liturgyRunHttp.payload.applicability_run_id,
      human_confirmed: true
    }
  });
  assert.equal(liturgyConfirmHttp.response.status, 201);
  assert.equal(liturgyConfirmHttp.payload.status, 'CONFIRMED');
  const liturgyPlanHttp = await call(env, '/api/app/liturgical-rubrics/plans', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-pln-000000001',
      public_slug: 'sunday-plan-http',
      title: 'Sunday Mass plan HTTP',
      celebration_label: 'Sunday Mass'
    }
  });
  assert.equal(liturgyPlanHttp.response.status, 201);
  assert.equal(liturgyPlanHttp.payload.validity_guaranteed, false);
  const liturgyPlanGet = await call(
    env,
    `/api/app/liturgical-rubrics/plan?plan_id=${liturgyPlanHttp.payload.plan_id}`,
    {token: buyer.token}
  );
  assert.equal(liturgyPlanGet.payload.celebration_label, 'Sunday Mass');
  const liturgyItemHttp = await call(env, '/api/app/liturgical-rubrics/items', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-itm-000000001',
      plan_id: liturgyPlanHttp.payload.plan_id,
      item_summary: 'Prepare altar books'
    }
  });
  assert.equal(liturgyItemHttp.response.status, 201);
  const liturgyItemGet = await call(
    env,
    `/api/app/liturgical-rubrics/item?item_id=${liturgyItemHttp.payload.item_id}`,
    {token: buyer.token}
  );
  assert.equal(liturgyItemGet.payload.item_summary.includes('altar'), true);
  assert.equal('assignee_subject' in liturgyItemGet.payload, false);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/approve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-apr-000000002',
      plan_id: liturgyPlanHttp.payload.plan_id,
      validity_guaranteed: true
    }
  })).response.status, 400);
  const liturgyApproveHttp = await call(env, '/api/app/liturgical-rubrics/approve', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-apr-000000001',
      plan_id: liturgyPlanHttp.payload.plan_id
    }
  });
  assert.equal(liturgyApproveHttp.response.status, 201);
  assert.equal(liturgyApproveHttp.payload.status, 'APPROVED');
  assert.equal((await call(
    env,
    `/api/app/liturgical-rubrics/norm?norm_id=${liturgyNormHttp.payload.norm_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/norms', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-nrm-000000008',
      public_slug: 'photo-refused-lit',
      title: 'Photos are refused.',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      edition_label: '2011',
      authority_label: 'USCCB demo',
      photo: 'rubric.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/norm', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/norm?norm_id=lit-nrm-missing-norm-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/norms?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-nrm-000000010',
      public_slug: 'extra-query-liturgy',
      title: 'Extra query is refused.',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      edition_label: '2011',
      authority_label: 'USCCB demo'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/liturgical-rubrics/applicability?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lit-app-000000006',
      celebration_label: 'Sunday Mass',
      rite_label: 'Roman Rite',
      jurisdiction_label: 'United States',
      date_label: '2026-12-06'
    }
  })).response.status, 404);
  const vacantMusicHttp = await call(env, '/api/app/sacred-music/works', {token: buyer.token});
  assert.equal(vacantMusicHttp.response.status, 200);
  assert.equal(vacantMusicHttp.payload.state, 'empty');
  assert.equal(vacantMusicHttp.payload.public_roster, false);
  assert.equal((await call(env, '/api/app/sacred-music/works', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-mus-wrk-000000002',
      public_slug: 'ave-maria-http',
      title: 'Ave Maria HTTP',
      composer_label: 'Schubert',
      edition_label: 'Demo edition',
      rights_status: 'LICENSED',
      liturgical_approval: 'APPROVED'
    }
  })).response.status, 403);
  const musicWorkHttp = await call(env, '/api/app/sacred-music/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-wrk-000000001',
      public_slug: 'ave-maria-http',
      title: 'Ave Maria HTTP',
      composer_label: 'Schubert',
      edition_label: 'Demo edition',
      rights_status: 'LICENSED',
      liturgical_approval: 'APPROVED'
    }
  });
  assert.equal(musicWorkHttp.response.status, 201);
  assert.equal(musicWorkHttp.payload.public_roster, false);
  const musicWorkReplay = await call(env, '/api/app/sacred-music/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-wrk-000000001',
      public_slug: 'ave-maria-http',
      title: 'Ave Maria HTTP',
      composer_label: 'Schubert',
      edition_label: 'Demo edition',
      rights_status: 'LICENSED',
      liturgical_approval: 'APPROVED'
    }
  });
  assert.equal(musicWorkReplay.response.status, 200);
  assert.equal(musicWorkReplay.payload.idempotent, true);
  const musicWorkGet = await call(
    env,
    `/api/app/sacred-music/work?work_id=${musicWorkHttp.payload.work_id}`,
    {token: buyer.token}
  );
  assert.equal(musicWorkGet.payload.edition_label, 'Demo edition');
  assert.equal('edition_label' in (await call(env, '/api/app/sacred-music/works', {token: buyer.token})).payload.items[0], false);
  const musicPlanHttp = await call(env, '/api/app/sacred-music/plans', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-pln-000000001',
      public_slug: 'sunday-music-http',
      title: 'Sunday music plan HTTP',
      celebration_label: 'Sunday Mass',
      work_id: musicWorkHttp.payload.work_id
    }
  });
  assert.equal(musicPlanHttp.response.status, 201);
  assert.equal(musicPlanHttp.payload.status, 'APPROVED');
  const musicPlanGet = await call(
    env,
    `/api/app/sacred-music/plan?plan_id=${musicPlanHttp.payload.plan_id}`,
    {token: buyer.token}
  );
  assert.equal(musicPlanGet.payload.celebration_label, 'Sunday Mass');
  assert.equal((await call(env, '/api/app/sacred-music/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-res-000000002',
      plan_id: musicPlanHttp.payload.plan_id,
      resource_type: 'PART_PACKET',
      rights_authorized: false,
      accessible_alternative: 'Large-print part packet.',
      watermark_or_expiry_note: 'Expires after the season.',
      human_reviewed: true
    }
  })).response.status, 400);
  const musicResourceHttp = await call(env, '/api/app/sacred-music/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-res-000000001',
      plan_id: musicPlanHttp.payload.plan_id,
      resource_type: 'PART_PACKET',
      rights_authorized: true,
      accessible_alternative: 'Large-print part packet.',
      watermark_or_expiry_note: 'Expires after the season.',
      human_reviewed: true
    }
  });
  assert.equal(musicResourceHttp.response.status, 201);
  const musicResourceGet = await call(
    env,
    `/api/app/sacred-music/resource?resource_id=${musicResourceHttp.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(musicResourceGet.payload.accessible_alternative.includes('Large-print'), true);
  assert.equal((await call(env, '/api/app/sacred-music/ensembles', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-ens-000000002',
      public_slug: 'public-roster-http',
      title: 'Public roster is refused',
      public_roster: true
    }
  })).response.status, 400);
  const musicEnsembleHttp = await call(env, '/api/app/sacred-music/ensembles', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-ens-000000001',
      public_slug: 'parish-choir-http',
      title: 'Parish choir HTTP'
    }
  });
  assert.equal(musicEnsembleHttp.response.status, 201);
  assert.equal(musicEnsembleHttp.payload.public_roster, false);
  const musicEnsembleGet = await call(
    env,
    `/api/app/sacred-music/ensemble?ensemble_id=${musicEnsembleHttp.payload.ensemble_id}`,
    {token: buyer.token}
  );
  assert.equal(musicEnsembleGet.payload.title, 'Parish choir HTTP');
  assert.equal((await call(env, '/api/app/sacred-music/rehearsals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-reh-000000002',
      ensemble_id: musicEnsembleHttp.payload.ensemble_id,
      plan_id: musicPlanHttp.payload.plan_id,
      schedule_label: 'Thursday 7pm',
      assigned_part_label: 'Soprano',
      performance_scored: true
    }
  })).response.status, 400);
  const musicRehearsalHttp = await call(env, '/api/app/sacred-music/rehearsals', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-reh-000000001',
      ensemble_id: musicEnsembleHttp.payload.ensemble_id,
      plan_id: musicPlanHttp.payload.plan_id,
      schedule_label: 'Thursday 7pm',
      assigned_part_label: 'Soprano'
    }
  });
  assert.equal(musicRehearsalHttp.response.status, 201);
  assert.equal(musicRehearsalHttp.payload.performance_scored, false);
  const musicRehearsalGet = await call(
    env,
    `/api/app/sacred-music/rehearsal?rehearsal_id=${musicRehearsalHttp.payload.rehearsal_id}`,
    {token: buyer.token}
  );
  assert.equal(musicRehearsalGet.payload.assigned_part_label, 'Soprano');
  assert.equal((await call(
    env,
    `/api/app/sacred-music/work?work_id=${musicWorkHttp.payload.work_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/sacred-music/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-wrk-000000008',
      public_slug: 'photo-refused-mus',
      title: 'Photos are refused.',
      composer_label: 'Schubert',
      edition_label: 'Demo edition',
      rights_status: 'LICENSED',
      liturgical_approval: 'APPROVED',
      photo: 'score.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/sacred-music/work', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/sacred-music/work?work_id=mus-wrk-missing-work-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/sacred-music/works?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-wrk-000000010',
      public_slug: 'extra-query-music',
      title: 'Extra query is refused.',
      composer_label: 'Schubert',
      edition_label: 'Demo edition',
      rights_status: 'LICENSED',
      liturgical_approval: 'APPROVED'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/sacred-music/resources?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mus-res-000000006',
      plan_id: musicPlanHttp.payload.plan_id,
      resource_type: 'PART_PACKET',
      rights_authorized: true,
      accessible_alternative: 'Extra query is refused.',
      watermark_or_expiry_note: 'Extra query is refused.',
      human_reviewed: true
    }
  })).response.status, 404);
  const vacantJournalHttp = await call(env, '/api/app/formation-journal/entries', {token: buyer.token});
  assert.equal(vacantJournalHttp.response.status, 200);
  assert.equal(vacantJournalHttp.payload.state, 'empty');
  assert.equal(vacantJournalHttp.payload.plaintext_retained, false);
  assert.equal((await call(env, '/api/app/formation-journal/entries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-ent-000000002',
      ciphertext_blob: 'Y2lwaGVyLWh0dHAtZW50cnktMDAx',
      key_envelope: 'ZW52ZWxvcGUtaHR0cC0wMDE=',
      plaintext: 'secret prayer notes'
    }
  })).response.status, 400);
  const journalEntryHttp = await call(env, '/api/app/formation-journal/entries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-ent-000000001',
      ciphertext_blob: 'Y2lwaGVyLWh0dHAtZW50cnktMDAx',
      key_envelope: 'ZW52ZWxvcGUtaHR0cC0wMDE='
    }
  });
  assert.equal(journalEntryHttp.response.status, 201);
  assert.equal(journalEntryHttp.payload.server_can_read_plaintext, false);
  const journalEntryReplay = await call(env, '/api/app/formation-journal/entries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-ent-000000001',
      ciphertext_blob: 'Y2lwaGVyLWh0dHAtZW50cnktMDAx',
      key_envelope: 'ZW52ZWxvcGUtaHR0cC0wMDE='
    }
  });
  assert.equal(journalEntryReplay.response.status, 200);
  assert.equal(journalEntryReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/formation-journal/entry?entry_id=${journalEntryHttp.payload.entry_id}`,
    {token: ownerToken}
  )).response.status, 404);
  const journalEntryGet = await call(
    env,
    `/api/app/formation-journal/entry?entry_id=${journalEntryHttp.payload.entry_id}`,
    {token: buyer.token}
  );
  assert.equal(journalEntryGet.payload.ciphertext_blob, 'Y2lwaGVyLWh0dHAtZW50cnktMDAx');
  assert.equal('ciphertext_blob' in (await call(env, '/api/app/formation-journal/entries', {token: buyer.token})).payload.items[0], false);
  const journalSealHttp = await call(env, '/api/app/formation-journal/seal', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-sel-000000001',
      entry_id: journalEntryHttp.payload.entry_id
    }
  });
  assert.equal(journalSealHttp.response.status, 201);
  assert.equal(journalSealHttp.payload.sealed, true);
  assert.equal((await call(env, '/api/app/formation-journal/reading', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-rdg-000000002',
      title: 'Devout Life HTTP',
      source_label: 'St. Francis de Sales',
      public_metadata_leaked: true
    }
  })).response.status, 400);
  const journalReadingHttp = await call(env, '/api/app/formation-journal/reading', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-rdg-000000001',
      title: 'Devout Life HTTP',
      source_label: 'St. Francis de Sales',
      private_note_summary: 'Private queue only'
    }
  });
  assert.equal(journalReadingHttp.response.status, 201);
  assert.equal(journalReadingHttp.payload.public_metadata_leaked, false);
  const journalReadingGet = await call(
    env,
    `/api/app/formation-journal/reading-item?reading_item_id=${journalReadingHttp.payload.reading_item_id}`,
    {token: buyer.token}
  );
  assert.equal(journalReadingGet.payload.private_note_summary, 'Private queue only');
  const journalProgressHttp = await call(env, '/api/app/formation-journal/progress', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-prg-000000001',
      reading_item_id: journalReadingHttp.payload.reading_item_id,
      progress_percent: 40
    }
  });
  assert.equal(journalProgressHttp.response.status, 201);
  assert.equal(journalProgressHttp.payload.progress_percent, 40);
  const journalProgressGet = await call(
    env,
    `/api/app/formation-journal/progress-record?progress_id=${journalProgressHttp.payload.progress_id}`,
    {token: buyer.token}
  );
  assert.equal(journalProgressGet.payload.progress_percent, 40);
  assert.equal((await call(env, '/api/app/formation-journal/goals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-gol-000000002',
      title: 'Daily examen HTTP',
      goal_summary: 'Practice nightly examen',
      spiritual_state: 'advanced'
    }
  })).response.status, 400);
  const journalGoalHttp = await call(env, '/api/app/formation-journal/goals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-gol-000000001',
      title: 'Daily examen HTTP',
      goal_summary: 'Practice nightly examen'
    }
  });
  assert.equal(journalGoalHttp.response.status, 201);
  assert.equal(journalGoalHttp.payload.punitive_streak, false);
  const journalGoalGet = await call(
    env,
    `/api/app/formation-journal/goal?goal_id=${journalGoalHttp.payload.goal_id}`,
    {token: buyer.token}
  );
  assert.equal(journalGoalGet.payload.goal_summary, 'Practice nightly examen');
  const journalCheckinHttp = await call(env, '/api/app/formation-journal/checkins', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-chk-000000001',
      goal_id: journalGoalHttp.payload.goal_id,
      checkin_summary: 'Completed examen on Monday'
    }
  });
  assert.equal(journalCheckinHttp.response.status, 201);
  const journalCheckinGet = await call(
    env,
    `/api/app/formation-journal/checkin?checkin_id=${journalCheckinHttp.payload.checkin_id}`,
    {token: buyer.token}
  );
  assert.equal(journalCheckinGet.payload.checkin_summary.includes('Monday'), true);
  const journalStatusHttp = await call(env, '/api/app/formation-journal/status', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-sts-000000001',
      goal_id: journalGoalHttp.payload.goal_id,
      status: 'COMPLETED'
    }
  });
  assert.equal(journalStatusHttp.response.status, 201);
  assert.equal(journalStatusHttp.payload.status, 'COMPLETED');
  assert.equal((await call(
    env,
    `/api/app/formation-journal/entry?entry_id=${journalEntryHttp.payload.entry_id}&storefront_key=HEBREW_JEWISH`,
    {token: buyer.token}
  )).response.status, 403);
  assert.equal((await call(env, '/api/app/formation-journal/entries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-ent-000000008',
      ciphertext_blob: 'Y2lwaGVyLXBob3RvLXJlZnVzZWQwMDE',
      key_envelope: 'ZW52ZWxvcGUtcGhvdG8tMDAx',
      photo: 'journal.png'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/formation-journal/entry', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/formation-journal/entry?entry_id=frm-ent-missing-entry-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/formation-journal/entries?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-ent-000000010',
      ciphertext_blob: 'Y2lwaGVyLWV4dHJhLXF1ZXJ5MDAx',
      key_envelope: 'ZW52ZWxvcGUtZXh0cmEtMDAx'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/formation-journal/reading?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-frm-rdg-000000006',
      title: 'Extra query is refused.',
      source_label: 'St. Francis de Sales'
    }
  })).response.status, 404);
  const vacantEvangelHttp = await call(env, '/api/app/evangelization/resources', {token: buyer.token});
  assert.equal(vacantEvangelHttp.response.status, 200);
  assert.equal(vacantEvangelHttp.payload.state, 'empty');
  assert.equal(vacantEvangelHttp.payload.ranking_inferred, false);
  assert.equal((await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-res-000000003',
      public_slug: 'buyer-guide-http',
      title: 'Buyer cannot publish',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000002',
      public_slug: 'seeker-guide-http',
      title: 'A seeker guide',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition',
      ranking_inferred: true
    }
  })).response.status, 400);
  const evangelResourceHttp = await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000001',
      public_slug: 'seeker-guide-http',
      title: 'A seeker guide',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition'
    }
  });
  assert.equal(evangelResourceHttp.response.status, 201);
  assert.equal(evangelResourceHttp.payload.ranking_inferred, false);
  const evangelResourceReplay = await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000001',
      public_slug: 'seeker-guide-http',
      title: 'A seeker guide',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition'
    }
  });
  assert.equal(evangelResourceReplay.response.status, 200);
  assert.equal(evangelResourceReplay.payload.idempotent, true);
  const evangelResourceGet = await call(
    env,
    `/api/app/evangelization/resource?resource_id=${evangelResourceHttp.payload.resource_id}`,
    {token: buyer.token}
  );
  assert.equal(evangelResourceGet.payload.dated_label, '2024 edition');
  assert.equal('dated_label' in (await call(env, '/api/app/evangelization/resources', {token: buyer.token})).payload.items[0], false);
  const evangelQuestionHttp = await call(env, '/api/app/evangelization/questions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-qst-000000001',
      public_slug: 'why-suffering-http',
      question_text: 'Why does God allow suffering?'
    }
  });
  assert.equal(evangelQuestionHttp.response.status, 201);
  assert.equal(evangelQuestionHttp.payload.status, 'OPEN');
  const evangelQuestionReplay = await call(env, '/api/app/evangelization/questions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-qst-000000001',
      public_slug: 'why-suffering-http',
      question_text: 'Why does God allow suffering?'
    }
  });
  assert.equal(evangelQuestionReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/evangelization/question?question_id=${evangelQuestionHttp.payload.question_id}`,
    {token: ownerToken}
  )).payload.question_text, 'Why does God allow suffering?');
  assert.equal('question_text' in (await call(env, '/api/app/evangelization/questions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/evangelization/packets', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-pkt-000000003',
      question_id: evangelQuestionHttp.payload.question_id,
      cited_source_label: 'CCC 309',
      competing_qualification: 'Some answers overclaim certainty.',
      contextual_qualification: 'This cites the Catechism, not a private revelation.'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/evangelization/packets', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-pkt-000000002',
      question_id: evangelQuestionHttp.payload.question_id,
      cited_source_label: 'CCC 309',
      competing_qualification: 'Some answers overclaim certainty.',
      contextual_qualification: 'This cites the Catechism, not a private revelation.',
      fabricated_answer: true
    }
  })).response.status, 400);
  const evangelPacketHttp = await call(env, '/api/app/evangelization/packets', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-pkt-000000001',
      question_id: evangelQuestionHttp.payload.question_id,
      cited_source_label: 'CCC 309',
      competing_qualification: 'Some answers overclaim certainty.',
      contextual_qualification: 'This cites the Catechism, not a private revelation.'
    }
  });
  assert.equal(evangelPacketHttp.response.status, 201);
  assert.equal(evangelPacketHttp.payload.fabricated_answer, false);
  const evangelPacketReplay = await call(env, '/api/app/evangelization/packets', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-pkt-000000001',
      question_id: evangelQuestionHttp.payload.question_id,
      cited_source_label: 'CCC 309',
      competing_qualification: 'Some answers overclaim certainty.',
      contextual_qualification: 'This cites the Catechism, not a private revelation.'
    }
  });
  assert.equal(evangelPacketReplay.response.status, 200);
  assert.equal((await call(env, '/api/app/evangelization/publish', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-pub-000000002',
      packet_id: evangelPacketHttp.payload.packet_id,
      human_reviewed: false
    }
  })).response.status, 400);
  const evangelPublishHttp = await call(env, '/api/app/evangelization/publish', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-pub-000000001',
      packet_id: evangelPacketHttp.payload.packet_id,
      human_reviewed: true
    }
  });
  assert.equal(evangelPublishHttp.response.status, 201);
  assert.equal(evangelPublishHttp.payload.status, 'PUBLISHED');
  assert.equal((await call(
    env,
    `/api/app/evangelization/packet?packet_id=${evangelPacketHttp.payload.packet_id}`,
    {token: buyer.token}
  )).payload.competing_qualification, 'Some answers overclaim certainty.');
  assert.equal('competing_qualification' in (await call(env, '/api/app/evangelization/packets', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/evangelization/contacts', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-ctc-000000003',
      public_slug: 'buyer-office-http',
      display_name: 'Buyer office',
      contact_channel: 'IN_APP parish office',
      verified: true,
      nonemergency_warning: 'This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  })).response.status, 403);
  const evangelContactHttp = await call(env, '/api/app/evangelization/contacts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-ctc-000000001',
      public_slug: 'parish-office-http',
      display_name: 'Parish office',
      contact_channel: 'IN_APP parish office',
      verified: true,
      nonemergency_warning: 'This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(evangelContactHttp.response.status, 201);
  assert.equal(evangelContactHttp.payload.emergency_dispatch, false);
  const evangelContactReplay = await call(env, '/api/app/evangelization/contacts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-ctc-000000001',
      public_slug: 'parish-office-http',
      display_name: 'Parish office',
      contact_channel: 'IN_APP parish office',
      verified: true,
      nonemergency_warning: 'This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(evangelContactReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/evangelization/contact?contact_id=${evangelContactHttp.payload.contact_id}`,
    {token: buyer.token}
  )).payload.nonemergency_warning, 'This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.');
  assert.equal('nonemergency_warning' in (await call(env, '/api/app/evangelization/contacts', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/evangelization/referrals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-ref-000000002',
      contact_id: evangelContactHttp.payload.contact_id,
      consented_summary: 'Please share the seeker guide.',
      consent_given: true,
      giving_or_purchase_involved: true
    }
  })).response.status, 400);
  const evangelReferralHttp = await call(env, '/api/app/evangelization/referrals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-ref-000000001',
      contact_id: evangelContactHttp.payload.contact_id,
      consented_summary: 'Please share the seeker guide.',
      consent_given: true
    }
  });
  assert.equal(evangelReferralHttp.response.status, 201);
  assert.equal(evangelReferralHttp.payload.giving_or_purchase_involved, false);
  const evangelReferralReplay = await call(env, '/api/app/evangelization/referrals', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-ref-000000001',
      contact_id: evangelContactHttp.payload.contact_id,
      consented_summary: 'Please share the seeker guide.',
      consent_given: true
    }
  });
  assert.equal(evangelReferralReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/evangelization/referral?referral_id=${evangelReferralHttp.payload.referral_id}`,
    {token: buyer.token}
  )).payload.consented_summary, 'Please share the seeker guide.');
  assert.equal('consented_summary' in (await call(env, '/api/app/evangelization/referrals', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/evangelization/referral?referral_id=${evangelReferralHttp.payload.referral_id}`,
    {token: ownerToken}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000004',
      public_slug: 'photo-guide-http',
      title: 'Photo is refused',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition',
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/evangelization/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000005',
      public_slug: 'hebrew-guide-http',
      title: 'Hebrew is refused',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/evangelization/questions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-qst-000000004',
      public_slug: 'confession-qst-http',
      question_text: 'This records a confession of a living person.'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/evangelization/resource', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/evangelization/resource?resource_id=eva-res-missing-resource-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/evangelization/resources?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-eva-res-000000010',
      public_slug: 'extra-query-http',
      title: 'Extra query is refused.',
      audience_label: 'Inquirers',
      language_label: 'English',
      accessibility_label: 'Large print',
      source_label: 'Catechism of the Catholic Church',
      dated_label: '2024 edition'
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/evangelization/questions?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-eva-qst-000000006',
      public_slug: 'extra-question-http',
      question_text: 'Extra query is refused.'
    }
  })).response.status, 404);
  const vacantVocationHttp = await call(env, '/api/app/vocation-resources/paths', {token: buyer.token});
  assert.equal(vacantVocationHttp.response.status, 200);
  assert.equal(vacantVocationHttp.payload.state, 'empty');
  assert.equal(vacantVocationHttp.payload.suitability_recommendation, false);
  assert.equal((await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-pth-000000003',
      public_slug: 'buyer-path-http',
      title: 'Buyer cannot publish',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000002',
      public_slug: 'diocesan-priesthood-http',
      title: 'Diocesan priesthood overview',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true,
      suitability_recommendation: true
    }
  })).response.status, 400);
  const vocationPathHttp = await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000001',
      public_slug: 'diocesan-priesthood-http',
      title: 'Diocesan priesthood overview',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true
    }
  });
  assert.equal(vocationPathHttp.response.status, 201);
  assert.equal(vocationPathHttp.payload.suitability_recommendation, false);
  const vocationPathReplay = await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000001',
      public_slug: 'diocesan-priesthood-http',
      title: 'Diocesan priesthood overview',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true
    }
  });
  assert.equal(vocationPathReplay.response.status, 200);
  assert.equal(vocationPathReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/path?path_id=${vocationPathHttp.payload.path_id}`,
    {token: buyer.token}
  )).payload.dated_label, '2026-02');
  assert.equal('dated_label' in (await call(env, '/api/app/vocation-resources/paths', {token: buyer.token})).payload.items[0], false);
  const vocationCommunityHttp = await call(env, '/api/app/vocation-resources/communities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-com-000000001',
      public_slug: 'education-sisters-http',
      identity_label: 'Education sisters',
      charism_label: 'Education',
      location_label: 'Midwest',
      eligibility_information: 'Ages 21-40 as published',
      verification_status: 'VERIFIED',
      honest_gaps_label: 'No visit calendar published yet'
    }
  });
  assert.equal(vocationCommunityHttp.response.status, 201);
  const vocationCommunityReplay = await call(env, '/api/app/vocation-resources/communities', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-com-000000001',
      public_slug: 'education-sisters-http',
      identity_label: 'Education sisters',
      charism_label: 'Education',
      location_label: 'Midwest',
      eligibility_information: 'Ages 21-40 as published',
      verification_status: 'VERIFIED',
      honest_gaps_label: 'No visit calendar published yet'
    }
  });
  assert.equal(vocationCommunityReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/community?community_id=${vocationCommunityHttp.payload.community_id}`,
    {token: buyer.token}
  )).payload.eligibility_information, 'Ages 21-40 as published');
  assert.equal('eligibility_information' in (await call(env, '/api/app/vocation-resources/communities', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/vocation-resources/communities', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-com-000000003',
      public_slug: 'buyer-sisters-http',
      identity_label: 'Buyer sisters',
      charism_label: 'Education',
      location_label: 'Midwest',
      eligibility_information: 'Ages 21-40 as published',
      verification_status: 'VERIFIED',
      honest_gaps_label: 'No visit calendar published yet'
    }
  })).response.status, 403);
  const vocationDirectorHttp = await call(env, '/api/app/vocation-resources/directors', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-dir-000000001',
      community_id: vocationCommunityHttp.payload.community_id,
      public_slug: 'vocation-director-http',
      display_name: 'Vocation director',
      contact_channel: 'IN_APP vocation office',
      verified: true
    }
  });
  assert.equal(vocationDirectorHttp.response.status, 201);
  assert.equal(vocationDirectorHttp.payload.live_email, false);
  const vocationDirectorReplay = await call(env, '/api/app/vocation-resources/directors', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-dir-000000001',
      community_id: vocationCommunityHttp.payload.community_id,
      public_slug: 'vocation-director-http',
      display_name: 'Vocation director',
      contact_channel: 'IN_APP vocation office',
      verified: true
    }
  });
  assert.equal(vocationDirectorReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/director?director_id=${vocationDirectorHttp.payload.director_id}`,
    {token: buyer.token}
  )).payload.contact_channel, 'IN_APP vocation office');
  assert.equal('contact_channel' in (await call(env, '/api/app/vocation-resources/directors', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/vocation-resources/directors', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-dir-000000003',
      community_id: vocationCommunityHttp.payload.community_id,
      public_slug: 'buyer-director-http',
      display_name: 'Buyer director',
      contact_channel: 'IN_APP vocation office',
      verified: true
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/vocation-resources/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-inq-000000002',
      director_id: vocationDirectorHttp.payload.director_id,
      consented_summary: 'I would like to learn more.',
      consent_given: true,
      promise_made: true,
      safeguarding_note: 'Adult inquiry only. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  })).response.status, 400);
  const vocationInquiryHttp = await call(env, '/api/app/vocation-resources/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-inq-000000001',
      director_id: vocationDirectorHttp.payload.director_id,
      consented_summary: 'I would like to learn more.',
      consent_given: true,
      safeguarding_note: 'Adult inquiry only. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(vocationInquiryHttp.response.status, 201);
  assert.equal(vocationInquiryHttp.payload.promise_made, false);
  const vocationInquiryReplay = await call(env, '/api/app/vocation-resources/inquiries', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-inq-000000001',
      director_id: vocationDirectorHttp.payload.director_id,
      consented_summary: 'I would like to learn more.',
      consent_given: true,
      safeguarding_note: 'Adult inquiry only. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(vocationInquiryReplay.response.status, 200);
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/inquiry?inquiry_id=${vocationInquiryHttp.payload.inquiry_id}`,
    {token: buyer.token}
  )).payload.consented_summary, 'I would like to learn more.');
  assert.equal('consented_summary' in (await call(env, '/api/app/vocation-resources/inquiries', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/inquiry?inquiry_id=${vocationInquiryHttp.payload.inquiry_id}`,
    {token: ownerToken}
  )).response.status, 404);
  const vocationAckHttp = await call(env, '/api/app/vocation-resources/acknowledge', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-ack-000000001',
      inquiry_id: vocationInquiryHttp.payload.inquiry_id
    }
  });
  assert.equal(vocationAckHttp.response.status, 201);
  assert.equal(vocationAckHttp.payload.status, 'ACKNOWLEDGED');
  assert.equal((await call(
    env,
    `/api/app/vocation-resources/inquiry?inquiry_id=${vocationInquiryHttp.payload.inquiry_id}`,
    {token: buyer.token}
  )).payload.status, 'ACKNOWLEDGED');
  assert.equal((await call(env, '/api/app/vocation-resources/acknowledge', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-ack-000000003',
      inquiry_id: vocationInquiryHttp.payload.inquiry_id
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000004',
      public_slug: 'photo-path-http',
      title: 'Photo is refused',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true,
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000005',
      public_slug: 'hebrew-path-http',
      title: 'Hebrew is refused',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true,
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/vocation-resources/paths', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000006',
      public_slug: 'confession-path-http',
      title: 'This records a confession of a living person.',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/vocation-resources/path', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/vocation-resources/path?path_id=voc-pth-missing-path-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/vocation-resources/paths?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-voc-pth-000000010',
      public_slug: 'extra-path-http',
      title: 'Extra query is refused.',
      source_label: 'Diocese vocation office',
      dated_label: '2026-02',
      language_label: 'English',
      accessibility_label: 'Screen-reader friendly',
      human_reviewed: true
    }
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/vocation-resources/inquiries?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-voc-inq-000000006',
      director_id: vocationDirectorHttp.payload.director_id,
      consented_summary: 'Extra query is refused.',
      consent_given: true,
      safeguarding_note: 'Adult inquiry only. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  })).response.status, 404);
  const vacantAdorationHttp = await call(env, '/api/app/adoration-scheduler/schedules', {token: buyer.token});
  assert.equal(vacantAdorationHttp.response.status, 200);
  assert.equal(vacantAdorationHttp.payload.state, 'empty');
  assert.equal(vacantAdorationHttp.payload.public_roster, false);
  assert.equal(vacantAdorationHttp.payload.live_email, false);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-sch-000000003',
      public_slug: 'buyer-hour-http',
      title: 'Buyer cannot open',
      hour_label: 'Saturday 12:00',
      timezone_label: 'America/New_York'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000004',
      public_slug: 'capacity-two-http',
      title: 'Capacity two is refused',
      hour_label: 'Sunday 12:00',
      timezone_label: 'America/New_York',
      capacity: 2
    }
  })).response.status, 400);
  const adorationScheduleHttp = await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000001',
      public_slug: 'friday-noon-http',
      title: 'Friday noon adoration',
      hour_label: 'Friday 12:00',
      timezone_label: 'America/New_York'
    }
  });
  assert.equal(adorationScheduleHttp.response.status, 201);
  assert.equal(adorationScheduleHttp.payload.status, 'OPEN');
  assert.equal(adorationScheduleHttp.payload.capacity, 1);
  assert.match(adorationScheduleHttp.payload.schedule_id, /^ado-sch-/);
  const adorationScheduleReplay = await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000001',
      public_slug: 'friday-noon-http',
      title: 'Friday noon adoration',
      hour_label: 'Friday 12:00',
      timezone_label: 'America/New_York'
    }
  });
  assert.equal(adorationScheduleReplay.response.status, 200);
  assert.equal(adorationScheduleReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/schedule?schedule_id=${adorationScheduleHttp.payload.schedule_id}`,
    {token: buyer.token}
  )).payload.hour_label, 'Friday 12:00');
  assert.equal('hour_label' in (await call(env, '/api/app/adoration-scheduler/schedules', {token: buyer.token})).payload.items[0], false);
  const adorationCommitmentHttp = await call(env, '/api/app/adoration-scheduler/commitments', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-cmt-000000001',
      schedule_id: adorationScheduleHttp.payload.schedule_id
    }
  });
  assert.equal(adorationCommitmentHttp.response.status, 201);
  assert.equal(adorationCommitmentHttp.payload.status, 'RESERVED');
  assert.equal(adorationCommitmentHttp.payload.confirmation, true);
  assert.match(adorationCommitmentHttp.payload.commitment_id, /^ado-cmt-/);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/commitment?commitment_id=${adorationCommitmentHttp.payload.commitment_id}`,
    {token: buyer.token}
  )).payload.schedule_id, adorationScheduleHttp.payload.schedule_id);
  assert.equal('schedule_id' in (await call(env, '/api/app/adoration-scheduler/commitments', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/adoration-scheduler/commitments', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-ado-cmt-000000003',
      schedule_id: adorationScheduleHttp.payload.schedule_id
    }
  })).response.status, 400);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/commitment?commitment_id=${adorationCommitmentHttp.payload.commitment_id}`,
    {token: contributor.token}
  )).response.status, 404);
  const adorationPreferenceHttp = await call(env, '/api/app/adoration-scheduler/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-prf-000000001',
      channel_label: 'IN_APP',
      timing_label: '24h-before',
      timezone_label: 'America/New_York',
      consent_given: true
    }
  });
  assert.equal(adorationPreferenceHttp.response.status, 201);
  assert.equal(adorationPreferenceHttp.payload.status, 'ACTIVE');
  assert.equal(adorationPreferenceHttp.payload.live_email, false);
  assert.match(adorationPreferenceHttp.payload.preference_id, /^ado-prf-/);
  const adorationPreferenceReplay = await call(env, '/api/app/adoration-scheduler/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-prf-000000001',
      channel_label: 'IN_APP',
      timing_label: '24h-before',
      timezone_label: 'America/New_York',
      consent_given: true
    }
  });
  assert.equal(adorationPreferenceReplay.response.status, 200);
  assert.equal(adorationPreferenceReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/preference?preference_id=${adorationPreferenceHttp.payload.preference_id}`,
    {token: buyer.token}
  )).payload.timing_label, '24h-before');
  assert.equal('timing_label' in (await call(env, '/api/app/adoration-scheduler/preferences', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/adoration-scheduler/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-prf-000000003',
      channel_label: 'IN_APP',
      timing_label: '24h-before',
      timezone_label: 'America/New_York',
      consent_given: false
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/adoration-scheduler/reminders', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-rmd-000000003',
      commitment_id: adorationCommitmentHttp.payload.commitment_id,
      preference_id: adorationPreferenceHttp.payload.preference_id,
      generic_message: 'Upcoming adoration hour reminder'
    }
  })).response.status, 403);
  const adorationReminderHttp = await call(env, '/api/app/adoration-scheduler/reminders', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-rmd-000000001',
      commitment_id: adorationCommitmentHttp.payload.commitment_id,
      preference_id: adorationPreferenceHttp.payload.preference_id,
      generic_message: 'Upcoming adoration hour reminder'
    }
  });
  assert.equal(adorationReminderHttp.response.status, 201);
  assert.equal(adorationReminderHttp.payload.status, 'QUEUED');
  assert.equal(adorationReminderHttp.payload.live_email, false);
  assert.match(adorationReminderHttp.payload.reminder_id, /^ado-rmd-/);
  const adorationReminderReplay = await call(env, '/api/app/adoration-scheduler/reminders', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-rmd-000000001',
      commitment_id: adorationCommitmentHttp.payload.commitment_id,
      preference_id: adorationPreferenceHttp.payload.preference_id,
      generic_message: 'Upcoming adoration hour reminder'
    }
  });
  assert.equal(adorationReminderReplay.response.status, 200);
  assert.equal(adorationReminderReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/reminder?reminder_id=${adorationReminderHttp.payload.reminder_id}`,
    {token: buyer.token}
  )).payload.generic_message, 'Upcoming adoration hour reminder');
  assert.equal('generic_message' in (await call(env, '/api/app/adoration-scheduler/reminders', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/adoration-scheduler/substitutes', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-sub-000000002',
      commitment_id: adorationCommitmentHttp.payload.commitment_id,
      public_identity_exposed: true
    }
  })).response.status, 400);
  const adorationSubstituteHttp = await call(env, '/api/app/adoration-scheduler/substitutes', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-sub-000000001',
      commitment_id: adorationCommitmentHttp.payload.commitment_id
    }
  });
  assert.equal(adorationSubstituteHttp.response.status, 201);
  assert.equal(adorationSubstituteHttp.payload.status, 'OPEN');
  assert.equal(adorationSubstituteHttp.payload.public_identity_exposed, false);
  assert.match(adorationSubstituteHttp.payload.substitute_request_id, /^ado-sub-/);
  const adorationSubstituteReplay = await call(env, '/api/app/adoration-scheduler/substitutes', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-ado-sub-000000001',
      commitment_id: adorationCommitmentHttp.payload.commitment_id
    }
  });
  assert.equal(adorationSubstituteReplay.response.status, 200);
  assert.equal(adorationSubstituteReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/substitute?substitute_request_id=${adorationSubstituteHttp.payload.substitute_request_id}`,
    {token: contributor.token}
  )).payload.commitment_id, adorationCommitmentHttp.payload.commitment_id);
  assert.equal('requester_subject' in (await call(env, '/api/app/adoration-scheduler/substitutes', {token: contributor.token})).payload.items[0], false);
  const adorationOfferHttp = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: contributor.token,
    body: {
      request_id: 'http-ado-off-000000001',
      substitute_request_id: adorationSubstituteHttp.payload.substitute_request_id
    }
  });
  assert.equal(adorationOfferHttp.response.status, 201);
  assert.equal(adorationOfferHttp.payload.status, 'ACCEPTED');
  assert.match(adorationOfferHttp.payload.offer_id, /^ado-off-/);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/commitment?commitment_id=${adorationCommitmentHttp.payload.commitment_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/commitment?commitment_id=${adorationCommitmentHttp.payload.commitment_id}`,
    {token: contributor.token}
  )).payload.status, 'COVERED');
  assert.equal((await call(
    env,
    `/api/app/adoration-scheduler/offer?offer_id=${adorationOfferHttp.payload.offer_id}`,
    {token: contributor.token}
  )).payload.substitute_request_id, adorationSubstituteHttp.payload.substitute_request_id);
  assert.equal('volunteer_subject' in (await call(env, '/api/app/adoration-scheduler/offers', {token: contributor.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000005',
      public_slug: 'photo-hour-http',
      title: 'Photo is refused',
      hour_label: 'Monday 12:00',
      timezone_label: 'America/New_York',
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000006',
      public_slug: 'hebrew-hour-http',
      title: 'Hebrew is refused',
      hour_label: 'Tuesday 12:00',
      timezone_label: 'America/New_York',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000007',
      public_slug: 'confession-hour-http',
      title: 'This records a confession of a living person.',
      hour_label: 'Wednesday 12:00',
      timezone_label: 'America/New_York'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedule', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedule?schedule_id=ado-sch-missing-hour-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/adoration-scheduler/schedules?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ado-sch-000000010',
      public_slug: 'extra-hour-http',
      title: 'Extra query is refused.',
      hour_label: 'Friday 13:00',
      timezone_label: 'America/New_York'
    }
  })).response.status, 404);
  const vacantFacilitiesHttp = await call(env, '/api/app/facilities-management/reports', {token: buyer.token});
  assert.equal(vacantFacilitiesHttp.response.status, 200);
  assert.equal(vacantFacilitiesHttp.payload.state, 'empty');
  assert.equal(vacantFacilitiesHttp.payload.emergency_dispatch, false);
  assert.equal(vacantFacilitiesHttp.payload.surveillance_or_control, false);
  const facilitiesReportHttp = await call(env, '/api/app/facilities-management/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000001',
      public_slug: 'boiler-leak-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'Visible drip near valve',
      urgency_label: 'High',
      safety_notice: 'Human triage required. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(facilitiesReportHttp.response.status, 201);
  assert.equal(facilitiesReportHttp.payload.status, 'SUBMITTED');
  assert.equal(facilitiesReportHttp.payload.human_triage_required, true);
  assert.match(facilitiesReportHttp.payload.report_id, /^fac-rpt-/);
  const facilitiesReportReplay = await call(env, '/api/app/facilities-management/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000001',
      public_slug: 'boiler-leak-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'Visible drip near valve',
      urgency_label: 'High',
      safety_notice: 'Human triage required. This is not emergency dispatch. If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.'
    }
  });
  assert.equal(facilitiesReportReplay.response.status, 200);
  assert.equal(facilitiesReportReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/report?report_id=${facilitiesReportHttp.payload.report_id}`,
    {token: buyer.token}
  )).payload.description_text, 'Visible drip near valve');
  assert.equal('description_text' in (await call(env, '/api/app/facilities-management/reports', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/report?report_id=${facilitiesReportHttp.payload.report_id}`,
    {token: contributor.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/facilities-management/work-orders', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-wo-000000003',
      report_id: facilitiesReportHttp.payload.report_id,
      assignee_label: 'Vendor A',
      estimate_label: '2 hours',
      parts_label: 'Gasket kit',
      authorization_approved: true
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/facilities-management/work-orders', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-wo-000000002',
      report_id: facilitiesReportHttp.payload.report_id,
      assignee_label: 'Vendor A',
      estimate_label: '2 hours',
      parts_label: 'Gasket kit',
      authorization_approved: false
    }
  })).response.status, 400);
  const facilitiesWorkOrderHttp = await call(env, '/api/app/facilities-management/work-orders', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-wo-000000001',
      report_id: facilitiesReportHttp.payload.report_id,
      assignee_label: 'Vendor A',
      estimate_label: '2 hours',
      parts_label: 'Gasket kit',
      authorization_approved: true
    }
  });
  assert.equal(facilitiesWorkOrderHttp.response.status, 201);
  assert.equal(facilitiesWorkOrderHttp.payload.status, 'OPEN');
  assert.match(facilitiesWorkOrderHttp.payload.work_order_id, /^fac-wo-/);
  const facilitiesWorkOrderReplay = await call(env, '/api/app/facilities-management/work-orders', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-wo-000000001',
      report_id: facilitiesReportHttp.payload.report_id,
      assignee_label: 'Vendor A',
      estimate_label: '2 hours',
      parts_label: 'Gasket kit',
      authorization_approved: true
    }
  });
  assert.equal(facilitiesWorkOrderReplay.response.status, 200);
  assert.equal(facilitiesWorkOrderReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/work-order?work_order_id=${facilitiesWorkOrderHttp.payload.work_order_id}`,
    {token: buyer.token}
  )).payload.parts_label, 'Gasket kit');
  assert.equal('parts_label' in (await call(env, '/api/app/facilities-management/work-orders', {token: buyer.token})).payload.items[0], false);
  const facilitiesTransitionHttp = await call(env, '/api/app/facilities-management/transitions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-trn-000000001',
      work_order_id: facilitiesWorkOrderHttp.payload.work_order_id,
      to_status: 'IN_PROGRESS',
      note_text: 'Vendor on site'
    }
  });
  assert.equal(facilitiesTransitionHttp.response.status, 201);
  assert.equal(facilitiesTransitionHttp.payload.to_status, 'IN_PROGRESS');
  assert.match(facilitiesTransitionHttp.payload.transition_id, /^fac-trn-/);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/transition?transition_id=${facilitiesTransitionHttp.payload.transition_id}`,
    {token: buyer.token}
  )).payload.note_text, 'Vendor on site');
  assert.equal('note_text' in (await call(env, '/api/app/facilities-management/transitions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/facilities-management/meters', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-mtr-000000003',
      public_slug: 'buyer-meter-http',
      meter_label: 'Buyer meter',
      source_label: 'Utility feed',
      interval_label: 'hourly',
      baseline_label: '2025 average'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/facilities-management/meters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-mtr-000000002',
      public_slug: 'surveillance-meter-http',
      meter_label: 'Hall electric',
      source_label: 'Utility feed',
      interval_label: 'hourly',
      baseline_label: '2025 average',
      surveillance_or_control: true
    }
  })).response.status, 400);
  const facilitiesMeterHttp = await call(env, '/api/app/facilities-management/meters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-mtr-000000001',
      public_slug: 'hall-electric-http',
      meter_label: 'Hall electric',
      source_label: 'Utility feed',
      interval_label: 'hourly',
      baseline_label: '2025 average'
    }
  });
  assert.equal(facilitiesMeterHttp.response.status, 201);
  assert.equal(facilitiesMeterHttp.payload.surveillance_or_control, false);
  assert.match(facilitiesMeterHttp.payload.meter_id, /^fac-mtr-/);
  const facilitiesMeterReplay = await call(env, '/api/app/facilities-management/meters', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-mtr-000000001',
      public_slug: 'hall-electric-http',
      meter_label: 'Hall electric',
      source_label: 'Utility feed',
      interval_label: 'hourly',
      baseline_label: '2025 average'
    }
  });
  assert.equal(facilitiesMeterReplay.response.status, 200);
  assert.equal(facilitiesMeterReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/meter?meter_id=${facilitiesMeterHttp.payload.meter_id}`,
    {token: buyer.token}
  )).payload.baseline_label, '2025 average');
  assert.equal('baseline_label' in (await call(env, '/api/app/facilities-management/meters', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/facilities-management/readings', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rdg-000000003',
      meter_id: facilitiesMeterHttp.payload.meter_id,
      reading_value: '120',
      quality_label: 'valid'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/facilities-management/readings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rdg-000000002',
      meter_id: facilitiesMeterHttp.payload.meter_id,
      reading_value: '9999',
      quality_label: 'valid',
      anomaly_flagged: true,
      human_reviewed: false
    }
  })).response.status, 400);
  const facilitiesReadingHttp = await call(env, '/api/app/facilities-management/readings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rdg-000000001',
      meter_id: facilitiesMeterHttp.payload.meter_id,
      reading_value: '120',
      quality_label: 'valid'
    }
  });
  assert.equal(facilitiesReadingHttp.response.status, 201);
  assert.equal(facilitiesReadingHttp.payload.status, 'RECORDED');
  assert.match(facilitiesReadingHttp.payload.reading_id, /^fac-rdg-/);
  const facilitiesReadingReplay = await call(env, '/api/app/facilities-management/readings', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-fac-rdg-000000001',
      meter_id: facilitiesMeterHttp.payload.meter_id,
      reading_value: '120',
      quality_label: 'valid'
    }
  });
  assert.equal(facilitiesReadingReplay.response.status, 200);
  assert.equal(facilitiesReadingReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/reading?reading_id=${facilitiesReadingHttp.payload.reading_id}`,
    {token: ownerToken}
  )).payload.reading_value, '120');
  assert.equal('reading_value' in (await call(env, '/api/app/facilities-management/readings', {token: ownerToken})).payload.items[0], false);
  assert.equal((await call(
    env,
    `/api/app/facilities-management/reading?reading_id=${facilitiesReadingHttp.payload.reading_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/facilities-management/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000004',
      public_slug: 'photo-report-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'Photo is refused',
      urgency_label: 'High',
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/facilities-management/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000005',
      public_slug: 'hebrew-report-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'Hebrew is refused',
      urgency_label: 'High',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/facilities-management/reports', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000006',
      public_slug: 'confession-report-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'This records a confession of a living person.',
      urgency_label: 'High'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/facilities-management/report', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/facilities-management/report?report_id=fac-rpt-missing-report-00002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/facilities-management/reports?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-fac-rpt-000000010',
      public_slug: 'extra-report-http',
      site_label: 'Parish hall',
      asset_label: 'Boiler',
      category_label: 'Plumbing',
      description_text: 'Extra query is refused.',
      urgency_label: 'High'
    }
  })).response.status, 404);
  const vacantManuscriptHttp = await call(env, '/api/app/manuscript-transcription/works', {token: buyer.token});
  assert.equal(vacantManuscriptHttp.response.status, 200);
  assert.equal(vacantManuscriptHttp.payload.state, 'empty');
  assert.equal(vacantManuscriptHttp.payload.source_altered, false);
  assert.equal(vacantManuscriptHttp.payload.vault_bytes, false);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-mss-wrk-000000003',
      public_slug: 'buyer-codex-http',
      title: 'Buyer cannot ingest',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000002',
      public_slug: 'altered-codex-http',
      title: 'Altered source is refused',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890',
      source_altered: true
    }
  })).response.status, 400);
  const manuscriptWorkHttp = await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000001',
      public_slug: 'demo-codex-http',
      title: 'Demo codex',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890'
    }
  });
  assert.equal(manuscriptWorkHttp.response.status, 201);
  assert.equal(manuscriptWorkHttp.payload.source_altered, false);
  assert.match(manuscriptWorkHttp.payload.manuscript_id, /^mss-wrk-/);
  const manuscriptWorkReplay = await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000001',
      public_slug: 'demo-codex-http',
      title: 'Demo codex',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890'
    }
  });
  assert.equal(manuscriptWorkReplay.response.status, 200);
  assert.equal(manuscriptWorkReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/manuscript-transcription/work?manuscript_id=${manuscriptWorkHttp.payload.manuscript_id}`,
    {token: buyer.token}
  )).payload.provenance_label, 'Diocesan archive gift 1890');
  assert.equal('provenance_label' in (await call(env, '/api/app/manuscript-transcription/works', {token: buyer.token})).payload.items[0], false);
  const manuscriptPageHttp = await call(env, '/api/app/manuscript-transcription/pages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-pg-000000001',
      manuscript_id: manuscriptWorkHttp.payload.manuscript_id,
      page_order: 1,
      color_label: 'sRGB',
      scale_label: '1:1',
      image_hash: '4'.repeat(64)
    }
  });
  assert.equal(manuscriptPageHttp.response.status, 201);
  assert.equal(manuscriptPageHttp.payload.status, 'CAPTURED');
  assert.match(manuscriptPageHttp.payload.page_id, /^mss-pg-/);
  const manuscriptPageReplay = await call(env, '/api/app/manuscript-transcription/pages', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-pg-000000001',
      manuscript_id: manuscriptWorkHttp.payload.manuscript_id,
      page_order: 1,
      color_label: 'sRGB',
      scale_label: '1:1',
      image_hash: '4'.repeat(64)
    }
  });
  assert.equal(manuscriptPageReplay.response.status, 200);
  assert.equal(manuscriptPageReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/manuscript-transcription/page?page_id=${manuscriptPageHttp.payload.page_id}`,
    {token: buyer.token}
  )).payload.image_hash, '4'.repeat(64));
  assert.equal('image_hash' in (await call(env, '/api/app/manuscript-transcription/pages', {token: buyer.token})).payload.items[0], false);
  const manuscriptTranscriptionHttp = await call(env, '/api/app/manuscript-transcription/transcriptions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-tr-000000001',
      page_id: manuscriptPageHttp.payload.page_id,
      diplomatic_text: 'In nomine Domini',
      normalized_text: 'In nomine Domini',
      uncertainty_note: 'Ligature uncertain at end'
    }
  });
  assert.equal(manuscriptTranscriptionHttp.response.status, 201);
  assert.equal(manuscriptTranscriptionHttp.payload.status, 'DRAFT');
  assert.equal(manuscriptTranscriptionHttp.payload.machine_suggestion_only, true);
  assert.match(manuscriptTranscriptionHttp.payload.transcription_id, /^mss-tr-/);
  const manuscriptTranscriptionReplay = await call(env, '/api/app/manuscript-transcription/transcriptions', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-tr-000000001',
      page_id: manuscriptPageHttp.payload.page_id,
      diplomatic_text: 'In nomine Domini',
      normalized_text: 'In nomine Domini',
      uncertainty_note: 'Ligature uncertain at end'
    }
  });
  assert.equal(manuscriptTranscriptionReplay.response.status, 200);
  assert.equal(manuscriptTranscriptionReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/manuscript-transcription/transcription?transcription_id=${manuscriptTranscriptionHttp.payload.transcription_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/manuscript-transcription/verify', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-mss-vr-000000003',
      transcription_id: manuscriptTranscriptionHttp.payload.transcription_id,
      human_verified: true
    }
  })).response.status, 403);
  const verifiedManuscriptHttp = await call(env, '/api/app/manuscript-transcription/verify', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-vr-000000001',
      transcription_id: manuscriptTranscriptionHttp.payload.transcription_id,
      human_verified: true
    }
  });
  assert.equal(verifiedManuscriptHttp.response.status, 201);
  assert.equal(verifiedManuscriptHttp.payload.status, 'VERIFIED');
  assert.equal((await call(
    env,
    `/api/app/manuscript-transcription/transcription?transcription_id=${manuscriptTranscriptionHttp.payload.transcription_id}`,
    {token: buyer.token}
  )).payload.diplomatic_text, 'In nomine Domini');
  assert.equal('diplomatic_text' in (await call(env, '/api/app/manuscript-transcription/transcriptions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/manuscript-transcription/translations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-tl-000000002',
      transcription_id: manuscriptTranscriptionHttp.payload.transcription_id,
      language_label: 'English',
      translation_text: 'In the name of the Lord',
      uncertainty_note: 'Literal rendering',
      illegible_claim: true,
      human_reviewed: true
    }
  })).response.status, 400);
  const manuscriptTranslationHttp = await call(env, '/api/app/manuscript-transcription/translations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-tl-000000001',
      transcription_id: manuscriptTranscriptionHttp.payload.transcription_id,
      language_label: 'English',
      translation_text: 'In the name of the Lord',
      uncertainty_note: 'Literal rendering',
      human_reviewed: true
    }
  });
  assert.equal(manuscriptTranslationHttp.response.status, 201);
  assert.equal(manuscriptTranslationHttp.payload.status, 'REVIEWED');
  assert.equal(manuscriptTranslationHttp.payload.illegible_claim, false);
  assert.match(manuscriptTranslationHttp.payload.translation_id, /^mss-tl-/);
  const manuscriptTranslationReplay = await call(env, '/api/app/manuscript-transcription/translations', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-tl-000000001',
      transcription_id: manuscriptTranscriptionHttp.payload.transcription_id,
      language_label: 'English',
      translation_text: 'In the name of the Lord',
      uncertainty_note: 'Literal rendering',
      human_reviewed: true
    }
  });
  assert.equal(manuscriptTranslationReplay.response.status, 200);
  assert.equal(manuscriptTranslationReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/manuscript-transcription/translation?translation_id=${manuscriptTranslationHttp.payload.translation_id}`,
    {token: buyer.token}
  )).payload.translation_text, 'In the name of the Lord');
  assert.equal('translation_text' in (await call(env, '/api/app/manuscript-transcription/translations', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000004',
      public_slug: 'photo-codex-http',
      title: 'Photo is refused',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890',
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000005',
      public_slug: 'hebrew-codex-http',
      title: 'Hebrew is refused',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000006',
      public_slug: 'confession-codex-http',
      title: 'This records a confession of a living person.',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/manuscript-transcription/work', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/manuscript-transcription/work?manuscript_id=mss-wrk-missing-work-0000002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/manuscript-transcription/works?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-mss-wrk-000000010',
      public_slug: 'extra-codex-http',
      title: 'Extra query is refused.',
      rights_label: 'Archive rights cleared',
      provenance_label: 'Diocesan archive gift 1890'
    }
  })).response.status, 404);
  const vacantLanguageHttp = await call(env, '/api/app/language-preservation/resources', {token: buyer.token});
  assert.equal(vacantLanguageHttp.response.status, 200);
  assert.equal(vacantLanguageHttp.payload.state, 'empty');
  assert.equal(vacantLanguageHttp.payload.public_default, false);
  assert.equal(vacantLanguageHttp.payload.vault_bytes, false);
  assert.equal((await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lan-res-000000003',
      public_slug: 'buyer-chant-http',
      title: 'Buyer cannot preserve',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000002',
      public_slug: 'public-chant-http',
      title: 'Public default is refused',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community',
      public_default: true
    }
  })).response.status, 400);
  const languageResourceHttp = await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000001',
      public_slug: 'latin-chant-http',
      title: 'Latin chant text',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  });
  assert.equal(languageResourceHttp.response.status, 201);
  assert.equal(languageResourceHttp.payload.public_default, false);
  assert.match(languageResourceHttp.payload.resource_id, /^lan-res-/);
  const languageResourceReplay = await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000001',
      public_slug: 'latin-chant-http',
      title: 'Latin chant text',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  });
  assert.equal(languageResourceReplay.response.status, 200);
  assert.equal(languageResourceReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/language-preservation/resource?resource_id=${languageResourceHttp.payload.resource_id}`,
    {token: buyer.token}
  )).payload.provenance_label, 'Parish choir archive');
  assert.equal('provenance_label' in (await call(env, '/api/app/language-preservation/resources', {token: buyer.token})).payload.items[0], false);
  const languagePublicationHttp = await call(env, '/api/app/language-preservation/publications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-pub-000000001',
      resource_id: languageResourceHttp.payload.resource_id,
      script_label: 'Latin',
      transcript_or_captions: 'Sample caption set',
      coverage_honesty_note: 'Partial dialect coverage only',
      access_mode: 'PUBLIC_APPROVED'
    }
  });
  assert.equal(languagePublicationHttp.response.status, 201);
  assert.equal(languagePublicationHttp.payload.status, 'APPROVED');
  assert.match(languagePublicationHttp.payload.publication_id, /^lan-pub-/);
  const languagePublicationReplay = await call(env, '/api/app/language-preservation/publications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-pub-000000001',
      resource_id: languageResourceHttp.payload.resource_id,
      script_label: 'Latin',
      transcript_or_captions: 'Sample caption set',
      coverage_honesty_note: 'Partial dialect coverage only',
      access_mode: 'PUBLIC_APPROVED'
    }
  });
  assert.equal(languagePublicationReplay.response.status, 200);
  assert.equal(languagePublicationReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/language-preservation/publication?publication_id=${languagePublicationHttp.payload.publication_id}`,
    {token: buyer.token}
  )).payload.transcript_or_captions, 'Sample caption set');
  assert.equal('transcript_or_captions' in (await call(env, '/api/app/language-preservation/publications', {token: buyer.token})).payload.items[0], false);
  const restrictedLanguageHttp = await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000008',
      public_slug: 'restricted-chant-http',
      title: 'Restricted chant text',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Community archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  });
  const restrictedPublicationHttp = await call(env, '/api/app/language-preservation/publications', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-pub-000000002',
      resource_id: restrictedLanguageHttp.payload.resource_id,
      script_label: 'Latin',
      transcript_or_captions: 'Restricted caption set',
      coverage_honesty_note: 'Community access only',
      access_mode: 'COMMUNITY_RESTRICTED'
    }
  });
  assert.equal((await call(
    env,
    `/api/app/language-preservation/publication?publication_id=${restrictedPublicationHttp.payload.publication_id}`,
    {token: buyer.token}
  )).response.status, 404);
  const languageContributionHttp = await call(env, '/api/app/language-preservation/contributions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lan-ctr-000000001',
      public_slug: 'dialect-clip-http',
      material_summary: 'Family oral history notes',
      authority_label: 'Family steward',
      provenance_label: 'Recorded 2024 with consent',
      consent_given: true,
      desired_access_label: 'Community restricted'
    }
  });
  assert.equal(languageContributionHttp.response.status, 201);
  assert.equal(languageContributionHttp.payload.status, 'SUBMITTED');
  assert.match(languageContributionHttp.payload.contribution_id, /^lan-ctr-/);
  const languageContributionReplay = await call(env, '/api/app/language-preservation/contributions', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lan-ctr-000000001',
      public_slug: 'dialect-clip-http',
      material_summary: 'Family oral history notes',
      authority_label: 'Family steward',
      provenance_label: 'Recorded 2024 with consent',
      consent_given: true,
      desired_access_label: 'Community restricted'
    }
  });
  assert.equal(languageContributionReplay.response.status, 200);
  assert.equal(languageContributionReplay.payload.idempotent, true);
  assert.equal((await call(
    env,
    `/api/app/language-preservation/contribution?contribution_id=${languageContributionHttp.payload.contribution_id}`,
    {token: buyer.token}
  )).payload.material_summary, 'Family oral history notes');
  assert.equal('material_summary' in (await call(env, '/api/app/language-preservation/contributions', {token: buyer.token})).payload.items[0], false);
  assert.equal((await call(env, '/api/app/language-preservation/reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-lan-rev-000000003',
      contribution_id: languageContributionHttp.payload.contribution_id,
      decision: 'APPROVE',
      rights_reviewed: true,
      fluent_language_reviewed: true,
      community_reviewed: true,
      note_text: 'Buyer cannot review'
    }
  })).response.status, 403);
  const languageReviewHttp = await call(env, '/api/app/language-preservation/reviews', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-rev-000000001',
      contribution_id: languageContributionHttp.payload.contribution_id,
      decision: 'APPROVE',
      rights_reviewed: true,
      fluent_language_reviewed: true,
      community_reviewed: true,
      note_text: 'Approved for preservation'
    }
  });
  assert.equal(languageReviewHttp.response.status, 201);
  assert.equal(languageReviewHttp.payload.status, 'RECORDED');
  assert.match(languageReviewHttp.payload.review_id, /^lan-rev-/);
  assert.equal((await call(
    env,
    `/api/app/language-preservation/review?review_id=${languageReviewHttp.payload.review_id}`,
    {token: ownerToken}
  )).payload.note_text, 'Approved for preservation');
  assert.equal((await call(
    env,
    `/api/app/language-preservation/review?review_id=${languageReviewHttp.payload.review_id}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000004',
      public_slug: 'photo-chant-http',
      title: 'Photo is refused',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community',
      photo: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000005',
      public_slug: 'hebrew-chant-http',
      title: 'Hebrew is refused',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/language-preservation/resources', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000006',
      public_slug: 'confession-chant-http',
      title: 'This records a confession of a living person.',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/language-preservation/resource', {token: buyer.token})).response.status, 400);
  assert.equal((await call(env, '/api/app/language-preservation/resource?resource_id=lan-res-missing-resource-0002', {token: buyer.token})).response.status, 404);
  assert.equal((await call(env, '/api/app/language-preservation/resources?foo=1', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-lan-res-000000010',
      public_slug: 'extra-chant-http',
      title: 'Extra query is refused.',
      language_code: 'la',
      dialect_label: 'Ecclesiastical Latin',
      provenance_label: 'Parish choir archive',
      rights_label: 'Community rights cleared',
      speaker_consent: true,
      classification_label: 'Liturgical text',
      sensitivity_label: 'Community'
    }
  })).response.status, 404);
  assert.equal(ownerSession.payload.handle, 'sandbox-owner');
  assert.equal(typeof ownerSession.payload.account_subject, 'string');
  assert.match(ownerSession.payload.account_subject, /^[A-Za-z0-9]/);
  assert.equal(contribSession.payload.state, 'empty');
});

test('COM-31 privacy preferences and production health stay unprofiled over HTTP', async () => {
  const {env} = await fixture();
  const ownerToken = await readyOwner(env);
  const buyer = await readyMember(env, ownerToken, {handle: 'http-priv-buyer', role: 'BUYER', prefix: 'http-priv'});
  const maker = await readyMember(env, ownerToken, {handle: 'http-priv-maker', role: 'MAKER', prefix: 'http-pmak'});

  const vacant = await call(env, '/api/app/privacy/preferences', {token: buyer.token});
  assert.equal(vacant.response.status, 200);
  assert.equal(vacant.payload.state, 'empty');
  assert.equal(vacant.payload.marketing_opt_in, false);
  assert.equal(vacant.payload.skip_selector, false);
  assert.equal(vacant.payload.never_skips_root, true);
  assert.equal(vacant.payload.religious_profile, false);
  assert.equal(vacant.payload.account_subject, undefined);

  const access = await call(env, '/api/app/privacy/accessibility', {token: buyer.token});
  assert.equal(access.response.status, 200);
  assert.equal(access.payload.skip_link, true);
  assert.equal(access.payload.never_skips_root, true);
  assert.equal(access.payload.religious_profiling, false);

  assert.equal((await call(env, '/api/app/privacy/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-priv-hebrew-00001', storefront_key: 'HEBREW_JEWISH', marketing_opt_in: false}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/privacy/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-priv-religion-0001', religion: 'Catholic'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/privacy/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-priv-skip-00000001', skip_selector: true}
  })).response.status, 400);

  const saved = await call(env, '/api/app/privacy/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-priv-set-00000001',
      marketing_opt_in: true,
      reduced_motion_pref: true,
      last_storefront_preference: 'CATHOLIC_CHRISTIAN'
    }
  });
  assert.equal(saved.response.status, 201);
  assert.equal(saved.payload.marketing_opt_in, true);
  assert.equal(saved.payload.last_storefront_preference, 'CATHOLIC_CHRISTIAN');
  assert.equal(saved.payload.never_skips_root, true);

  const replay = await call(env, '/api/app/privacy/preferences', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'http-priv-set-00000001',
      marketing_opt_in: true,
      reduced_motion_pref: true,
      last_storefront_preference: 'CATHOLIC_CHRISTIAN'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const revoked = await call(env, '/api/app/privacy/preferences/revoke', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-priv-revoke-00001'}
  });
  assert.equal(revoked.response.status, 201);
  assert.equal(revoked.payload.marketing_opt_in, false);
  assert.equal(revoked.payload.last_storefront_preference, null);

  const makerPrivacy = await call(env, '/api/app/privacy/preferences', {token: maker.token});
  assert.equal(makerPrivacy.response.status, 200);

  const health = await call(env, '/api/app/ops-health/status', {token: buyer.token});
  assert.equal(health.response.status, 200);
  assert.equal(health.payload.can_record, false);
  assert.equal(health.payload.religious_profiling, false);
  assert.equal(health.payload.dual_entry_retained, true);

  assert.equal((await call(env, '/api/app/ops-health/snapshots', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-ops-buyer-snap-01', status: 'HEALTHY', summary: 'Buyer cannot record snapshots.'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/ops-health/alerts', {token: buyer.token})).response.status, 403);

  const snapshot = await call(env, '/api/app/ops-health/snapshots', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ops-snap-00000001',
      status: 'ROLLBACK_READY',
      summary: 'Sandbox health recorded without religious profiling.'
    }
  });
  assert.equal(snapshot.response.status, 201);
  assert.equal(snapshot.payload.live_deploy_executed, false);
  assert.equal(snapshot.payload.catholic_only_root, false);

  const alert = await call(env, '/api/app/ops-health/alerts', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ops-alert-0000001',
      kind: 'ISOLATION',
      summary: 'Unauthorized cross-store access is refused.'
    }
  });
  assert.equal(alert.response.status, 201);
  const opened = await call(env, `/api/app/ops-health/alert?alert_id=${alert.payload.alert_id}`, {token: ownerToken});
  assert.equal(opened.response.status, 200);
  assert.equal((await call(env, '/api/app/ops-health/alert?alert_id=chalert-missing-00000001', {token: ownerToken})).response.status, 404);

  const smoke = await call(env, '/api/app/ops-health/rollback-smoke', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ops-smoke-0000001',
      summary: 'Dual-entry rollback smoke retains both choices.'
    }
  });
  assert.equal(smoke.response.status, 201);
  assert.equal(smoke.payload.dual_entry_retained, true);
  assert.equal(smoke.payload.catholic_only_root, false);
  assert.equal((await call(env, '/api/app/ops-health/rollback-smoke', {
    method: 'POST',
    token: ownerToken,
    body: {
      request_id: 'http-ops-smoke-root-0001',
      catholic_only_root: true,
      summary: 'Catholic-only root is refused.'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/privacy/preferences?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'http-priv-extra-000001', marketing_opt_in: false}
  })).response.status, 404);
});
