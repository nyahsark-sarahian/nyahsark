import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {
  getSettings, saveSettings, createQuote, createStorefrontQuote,
  beginCheckout, beginStorefrontCheckout, handlePaymentWebhook,
  listOrders, getOrder, updateTracking
} from '../src/commerce.js';

const migrationNames = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql',
  '0014_storefront_commerce_attribution.sql'
];
const migrations = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const CATHOLIC_STOREFRONT_ID = '00000000-0000-5100-8000-000000000001';
const HEBREW_STOREFRONT_ID = '00000000-0000-5100-8000-000000000002';
const CATHOLIC_STOREFRONT_KEY = 'CATHOLIC_CHRISTIAN';
const HEBREW_STOREFRONT_KEY = 'HEBREW_JEWISH';
const MEMBERSHIP_ID = 'membership-catholic-commerce-0001';
const MEMBERSHIP_HASH = 'c'.repeat(64);

function d1() {
  const sqlite = new DatabaseSync(':memory:');
  for (const sql of migrations) sqlite.exec(sql);
  const wrap = (sql, values = []) => ({
    bind(...next) {
      return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value));
    },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() {
      return sqlite.prepare(sql).get(...values) ?? null;
    },
    all() {
      return {results: sqlite.prepare(sql).all(...values)};
    }
  });
  const DB = {
    prepare(sql) { return wrap(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) {
      sqlite.exec(sql);
      return {count: 0};
    }
  };
  return {sqlite, DB};
}

const settingsPayload = (expectedVersion = 0, overrides = {}) => ({
  expected_version: expectedVersion,
  settings: {
    shipping_origin: {
      line1: '1 Studio Way', line2: null, city: 'New York', region: 'NY',
      postal_code: '10001', country_code: 'US'
    },
    destinations: [{id: 'US-NY', label: 'New York'}],
    shipping_services: [{id: 'ground', label: 'Ground'}],
    handling_amount_cents: 250,
    handling_scope: 'order',
    fulfillment_methods: ['shipping'],
    tax_status: 'configured',
    ...overrides
  },
  packing_profiles: [{
    id: 'packing-profile-0001', label: 'Artwork carton',
    length: 12, width: 10.5, height: 2.25, weight: 3, units: 'in_lb'
  }]
});

function addComplianceAssessment(sqlite, {
  artworkId = 'artwork-internal-0001',
  revisionId = 'revision-published-0001',
  decision = 'allow'
} = {}) {
  const sequence = Number(sqlite.prepare('SELECT count(*) AS n FROM catalog_compliance_assessments').get().n) + 1;
  const id = `assessment-commerce-${String(sequence).padStart(4, '0')}`;
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1',?,'deterministic','[]','[]','[]','test')`).run(
    id, artworkId, revisionId, decision
  );
  return id;
}

function seedArtwork(sqlite, stock = 1, complianceDecision = 'allow', membership = {}) {
  const artworkId = 'artwork-internal-0001';
  const revisionId = 'revision-published-0001';
  const baseConfiguration = 'configuration-base-0001';
  const frameConfiguration = 'configuration-frame-0001';
  const storefrontId = membership.storefront_id || CATHOLIC_STOREFRONT_ID;
  const membershipId = storefrontId === CATHOLIC_STOREFRONT_ID ? MEMBERSHIP_ID : 'membership-hebrew-commerce-0001';
  const membershipHash = membership.content_hash || MEMBERSHIP_HASH;
  const membershipOfferedForSale = membership.offered_for_sale === false ? 0 : 1;
  const bindMembership = membership.bind !== false && storefrontId === CATHOLIC_STOREFRONT_ID;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, 'art-001');
  sqlite.prepare(
    `INSERT INTO catalog_artwork_revisions(
       id,artwork_id,revision_number,source,title,description,category,base_price_cents,
       width_eighths,height_eighths,offered_for_sale,snapshot_json,content_hash,actor
     ) VALUES(?,?,1,'admin','Blue Heron','Original painting','Wildlife',10000,80,64,1,?,?,?)`
  ).run(revisionId, artworkId, JSON.stringify({
    title: 'Blue Heron',
    offered_for_sale: true,
    base_price_cents: 10000,
    width_eighths: 80,
    height_eighths: 64
  }), 'content-hash-000000000001', 'test');
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(baseConfiguration, artworkId);
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(frameConfiguration, artworkId);
  sqlite.prepare(
    'INSERT INTO catalog_revision_configurations(revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position) VALUES(?,?,?,1,?,?,?)'
  ).run(revisionId, baseConfiguration, 'Unframed', 0, 'packing-profile-0001', 0);
  sqlite.prepare(
    'INSERT INTO catalog_revision_configurations(revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position) VALUES(?,?,?,1,?,?,?)'
  ).run(revisionId, frameConfiguration, 'Walnut frame', 2500, 'packing-profile-0001', 1);
  sqlite.prepare(
    'INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version) VALUES(?,?,?,?,1)'
  ).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,?)').run(artworkId, stock);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,0)').run(artworkId);
  if (complianceDecision) addComplianceAssessment(sqlite, {artworkId, revisionId, decision: complianceDecision});
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,?,'Original painting','Wildlife','PUBLISHED',?,'en','ltr',?,1,?)`).run(
    membershipId,
    artworkId,
    storefrontId,
    storefrontId === CATHOLIC_STOREFRONT_ID ? 'blue-heron' : 'blue-heron-hebrew',
    membership.public_title || (storefrontId === CATHOLIC_STOREFRONT_ID ? 'Blue Heron' : 'Blue Heron Hebrew listing'),
    membershipOfferedForSale,
    storefrontId === CATHOLIC_STOREFRONT_ID ? 'legacy-catholic-baseline-v1' : 'hebrew-approval-ref-0001',
    membershipHash
  );
  if (bindMembership) {
    sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
      VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
      artworkId, JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: membershipHash})
    );
    sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,?,?,NULL,?)`).run(
      membershipId, CATHOLIC_STOREFRONT_ID, revisionId, 'content-hash-000000000001', 1, membershipHash, 1_795_176_000
    );
  }
  return {artworkId, revisionId, baseConfiguration, frameConfiguration, membershipId};
}

async function fixture({stock = 1, payment = true, packingStrategy = 'separate_packages', complianceDecision = 'allow', membership = {}} = {}) {
  const state = d1();
  await saveSettings(state.DB, settingsPayload(), 'test');
  const config = {
    packing_strategy: packingStrategy,
    tax_registration_reference: 'ny-registration-1',
    payment_merchant_reference: 'merchant-test-1'
  };
  state.sqlite.prepare(
    'UPDATE catalog_store_settings SET payment_status=?,payment_mode=?,config_json=? WHERE id=1'
  ).run(payment ? 'sandbox' : 'missing', payment ? 'sandbox' : 'disabled', JSON.stringify(config));
  const catalog = seedArtwork(state.sqlite, stock, complianceDecision, membership);
  return {...state, ...catalog};
}

const address = (postalCode = '10002') => ({
  recipient: 'Buyer', line1: '2 Buyer Street', line2: null, city: 'New York',
  region: 'NY', postal_code: postalCode, country_code: 'US'
});

const quoteRequest = (configurationId = 'configuration-base-0001', overrides = {}) => ({
  items: [{artwork_id: 'art-001', configuration_id: configurationId, quantity: 1}],
  delivery_address: address(),
  shipping_service_id: 'ground',
  ...overrides
});

function providerEnvironment() {
  const calls = {shipping: [], tax: [], sessions: [], cancels: [], verifies: []};
  const environment = {
    PAYMENT_PROVIDER_NAME: 'testpay',
    SHIPPING_PROVIDER: {
      async fetch(request) {
        const body = await request.json();
        calls.shipping.push(body);
        return Response.json({currency: 'USD', shipping_cents: 1000, service_reference: 'ship-rate-1'});
      }
    },
    TAX_PROVIDER: {
      async fetch(request) {
        const body = await request.json();
        calls.tax.push(body);
        return Response.json({
          currency: 'USD', tax_cents: 999, taxable_basis_cents: body.taxable_basis_cents,
          breakdown: {
            jurisdiction: 'New York City', jurisdiction_code: 'US-NY-NYC',
            rates: [{name: 'combined', rate_basis_points: 887.5}],
            source_reference: 'tax-source-1', calculated_at: '2026-11-20T12:00:00Z'
          }
        });
      }
    },
    PAYMENT_PROVIDER: {
      event: null,
      async fetch(request) {
        const url = new URL(request.url);
        if (url.pathname === '/sessions') {
          const body = await request.json();
          calls.sessions.push(body);
          return Response.json({
            session_id: `session-${body.order_id}`,
            hosted_url: `https://checkout.example.test/${body.order_id}`,
            order_id: body.order_id,
            amount_cents: body.amount_cents,
            currency: body.currency,
            mode: body.mode,
            merchant_reference: body.merchant_reference
          });
        }
        if (url.pathname === '/sessions/cancel') {
          const body = await request.json();
          calls.cancels.push(body);
          return Response.json({cancelled: true, session_id: body.session_id, order_id: body.order_id});
        }
        const raw = await request.text();
        calls.verifies.push({headers: Object.fromEntries(request.headers), raw});
        return Response.json(this.event || {verified: false});
      }
    }
  };
  return {environment, calls};
}

function paymentEvent(order, overrides = {}) {
  return {
    verified: true,
    provider: 'testpay',
    event_id: 'event-paid-0001',
    order_id: order.order_id,
    event_type: 'payment.completed',
    status: 'paid',
    amount_cents: order.amount_cents,
    currency: 'USD',
    merchant_reference: 'merchant-test-1',
    mode: 'sandbox',
    occurred_at: 1_795_176_000,
    ...overrides
  };
}

const webhookRequest = (eventId = 'raw-event') => new Request('https://store.test/api/payment/webhook', {
  method: 'POST',
  headers: {'content-type': 'application/json', 'x-provider-signature': 'valid-test-signature'},
  body: JSON.stringify({event_id: eventId})
});

async function readyQuote(state, environment, overrides = {}, context = {now: 1_795_176_000}) {
  return createQuote(state.DB, quoteRequest('configuration-base-0001', overrides), environment, context);
}

async function checkedOut(state, environment, {quoteOverrides = {}, checkoutKey = 'checkout-key-0001'} = {}) {
  const quote = await readyQuote(state, environment, quoteOverrides);
  const checkout = await beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: checkoutKey
  }, environment, {now: 1_795_176_100});
  return {...checkout, quote, amount_cents: quote.grand_total_cents};
}

const quoteRecordGuardNames = [
  'catalog_quote_insert_conflict',
  'catalog_quote_immutable_update',
  'catalog_quote_immutable_delete',
  'catalog_quote_line_insert_conflict',
  'catalog_quote_line_insert_closed',
  'catalog_quote_line_immutable_update',
  'catalog_quote_line_immutable_delete'
];

function simulatePreGuardQuoteCorruption(sqlite) {
  // Defense-in-depth fixture only: production 0008 keeps these guards installed.
  for (const name of quoteRecordGuardNames) sqlite.exec(`DROP TRIGGER IF EXISTS ${name}`);
}

function unpublishCatholicMembership(sqlite, state) {
  sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
    id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
    expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,created_at
  ) VALUES(?,?,?,?,?,?,'PUBLISHED','UNPUBLISHED','UNPUBLISH',?,?,?,?)`).run(
    'command-unpublish-commerce-0001',
    'd'.repeat(64),
    state.membershipId,
    CATHOLIC_STOREFRONT_ID,
    1,
    MEMBERSHIP_HASH,
    state.revisionId,
    'content-hash-000000000001',
    'owner:commerce-test',
    1_795_176_050
  );
}

function republishSharedRevisionWithoutMembershipBinding(sqlite, state) {
  const revisionId = 'revision-published-0002';
  const contentHash = 'content-hash-000000000002';
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,parent_revision_id,source,title,description,category,
    base_price_cents,width_eighths,height_eighths,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,2,?,'admin','Blue Heron revised','Original painting','Wildlife',10000,80,64,1,?,?,?)`).run(
    revisionId,
    state.artworkId,
    state.revisionId,
    JSON.stringify({
      title: 'Blue Heron revised',
      offered_for_sale: true,
      base_price_cents: 10000,
      width_eighths: 80,
      height_eighths: 64
    }),
    contentHash,
    'test'
  );
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
    revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
  ) VALUES(?,?,'Unframed',1,0,'packing-profile-0001',0)`).run(revisionId, state.baseConfiguration);
  addComplianceAssessment(sqlite, {artworkId: state.artworkId, revisionId, decision: 'allow'});
  sqlite.prepare(`UPDATE catalog_artwork_heads
    SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=2
    WHERE artwork_id=?`).run(revisionId, revisionId, revisionId, state.artworkId);
  return revisionId;
}

test('exact-store commerce authority is strict and blocks Hebrew commerce before any dependency access', async () => {
  let databaseTouches = 0;
  let environmentTouches = 0;
  const database = new Proxy({}, {
    get() {
      databaseTouches += 1;
      throw new Error('DATABASE_MUST_NOT_BE_TOUCHED');
    }
  });
  const environment = new Proxy({}, {
    get() {
      environmentTouches += 1;
      throw new Error('ENVIRONMENT_MUST_NOT_BE_TOUCHED');
    }
  });
  const invalidAuthorities = [
    undefined, null, '', 'catholic-christian', 'hebrew-jewish',
    'CATHOLIC_CHRISTIAN ', 'constructor', '__proto__', {}, [], new String(CATHOLIC_STOREFRONT_KEY)
  ];
  for (const authority of invalidAuthorities) {
    await assert.rejects(
      () => createStorefrontQuote(database, authority, {}, environment),
      (error) => error.status === 404 && error.message === 'Storefront not found'
    );
    await assert.rejects(
      () => beginStorefrontCheckout(database, authority, {}, environment),
      (error) => error.status === 404 && error.message === 'Storefront not found'
    );
  }
  for (const operation of [createStorefrontQuote, beginStorefrontCheckout]) {
    await assert.rejects(
      () => operation(database, HEBREW_STOREFRONT_KEY, {}, environment),
      (error) => error.status === 503 &&
        error.message === 'Storefront commerce is not available' &&
        error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
    );
  }
  assert.equal(databaseTouches, 0);
  assert.equal(environmentTouches, 0);
});

test('exact and generic Catholic commerce share replay identity and ignore body storefront spoofing', async () => {
  const state = await fixture();
  const {environment, calls} = providerEnvironment();
  const quoteInput = quoteRequest('configuration-base-0001', {
    idempotency_key: 'exact-store-quote-0001',
    storefront: HEBREW_STOREFRONT_KEY,
    storefront_key: HEBREW_STOREFRONT_KEY
  });
  const exactQuote = await createStorefrontQuote(
    state.DB,
    CATHOLIC_STOREFRONT_KEY,
    quoteInput,
    environment,
    {now: 1_795_176_000}
  );
  const genericQuoteReplay = await createQuote(state.DB, quoteInput, environment, {now: 1_795_176_001});
  assert.deepEqual(genericQuoteReplay, exactQuote);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 1);
  const quoteContext = state.sqlite.prepare(
    "SELECT resource_type,storefront_id FROM commerce_context_bindings WHERE resource_id=?"
  ).get(exactQuote.quote_id);
  assert.equal(quoteContext.resource_type, 'quote');
  assert.equal(quoteContext.storefront_id, CATHOLIC_STOREFRONT_ID);

  const checkoutInput = {
    quote_id: exactQuote.quote_id,
    idempotency_key: 'exact-store-checkout-0001',
    storefront: HEBREW_STOREFRONT_KEY,
    storefront_key: HEBREW_STOREFRONT_KEY
  };
  const exactOrder = await beginStorefrontCheckout(
    state.DB,
    CATHOLIC_STOREFRONT_KEY,
    checkoutInput,
    environment,
    {now: 1_795_176_100}
  );
  const genericOrderReplay = await beginCheckout(state.DB, checkoutInput, environment, {now: 1_795_176_101});
  assert.equal(genericOrderReplay.order_id, exactOrder.order_id);
  assert.equal(genericOrderReplay.idempotent, true);
  assert.equal(calls.sessions.length, 1);
  const orderContext = state.sqlite.prepare(
    "SELECT resource_type,storefront_id FROM commerce_context_bindings WHERE resource_id=?"
  ).get(exactOrder.order_id);
  assert.equal(orderContext.resource_type, 'order');
  assert.equal(orderContext.storefront_id, CATHOLIC_STOREFRONT_ID);

  const reverse = await fixture();
  const reverseProviders = providerEnvironment();
  const reverseQuoteInput = quoteRequest('configuration-base-0001', {idempotency_key: 'generic-store-quote-0001'});
  const genericQuote = await createQuote(reverse.DB, reverseQuoteInput, reverseProviders.environment, {now: 1_795_176_000});
  const exactQuoteReplay = await createStorefrontQuote(
    reverse.DB,
    CATHOLIC_STOREFRONT_KEY,
    reverseQuoteInput,
    reverseProviders.environment,
    {now: 1_795_176_001}
  );
  assert.deepEqual(exactQuoteReplay, genericQuote);
  const reverseCheckoutInput = {quote_id: genericQuote.quote_id, idempotency_key: 'generic-store-checkout-0001'};
  const genericOrder = await beginCheckout(reverse.DB, reverseCheckoutInput, reverseProviders.environment, {now: 1_795_176_100});
  const exactOrderReplay = await beginStorefrontCheckout(
    reverse.DB,
    CATHOLIC_STOREFRONT_KEY,
    reverseCheckoutInput,
    reverseProviders.environment,
    {now: 1_795_176_101}
  );
  assert.equal(exactOrderReplay.order_id, genericOrder.order_id);
  assert.equal(exactOrderReplay.idempotent, true);
  assert.equal(reverseProviders.calls.sessions.length, 1);
});

test('generic public commerce routes are fixed Catholic adapters with no new route surface', () => {
  const entrypoint = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');
  assert.match(entrypoint, /createStorefrontQuote\(env\.DB, CATHOLIC_PUBLIC_SCOPE, await readJson\(request, 64 \* 1024\), env\)/);
  assert.match(entrypoint, /beginStorefrontCheckout\(env\.DB, CATHOLIC_PUBLIC_SCOPE, await readJson\(request, 64 \* 1024\), env\)/);
  assert.equal([...entrypoint.matchAll(/url\.pathname === '\/api\/cart\/quote'/g)].length, 1);
  assert.equal([...entrypoint.matchAll(/url\.pathname === '\/api\/checkout'/g)].length, 1);
  assert.doesNotMatch(entrypoint, /\/api\/(?:catholic|jewish|storefronts\/[^'\"]+)\/(?:cart|checkout)/);
});

test('settings use UI shapes, preserve read-only payment state, and reject stale saves atomically', async () => {
  const {sqlite, DB} = d1();
  const saved = await saveSettings(DB, {
    ...settingsPayload(),
    settings: {...settingsPayload().settings, payment_status: 'live', payment_mode: 'live'}
  }, 'owner');
  assert.equal(saved.version, 1);
  assert.equal(saved.tax_status, 'verified');
  assert.equal(saved.settings.tax_status, 'configured');
  assert.equal(saved.payment_status, 'missing');
  assert.equal(saved.payment_mode, 'disabled');
  assert.equal(saved.packing_profiles[0].length, 12);
  assert.equal(saved.packing_profiles[0].width, 10.5);
  assert.equal(sqlite.prepare('SELECT length_value,width_value FROM catalog_packing_profiles').get().length_value, 12000);
  assert.equal(sqlite.prepare('SELECT width_value FROM catalog_packing_profiles').get().width_value, 10500);

  const stale = settingsPayload(0, {shipping_origin: {...settingsPayload().settings.shipping_origin, line1: 'Changed'}});
  stale.packing_profiles.push({id: 'packing-profile-stale', label: 'Stale', length: 1, width: 1, height: 1, weight: 1, units: 'in_lb'});
  await assert.rejects(() => saveSettings(DB, stale, 'stale-owner'), (error) => error.status === 409);
  const after = await getSettings(DB);
  assert.equal(after.version, 1);
  assert.equal(after.shipping_origin.line1, '1 Studio Way');
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_packing_profiles WHERE id='packing-profile-stale'").get().n, 0);
  assert.equal(sqlite.prepare("SELECT enabled FROM catalog_packing_profiles WHERE id='packing-profile-0001'").get().enabled, 1);

  const editedProfile = {...after.packing_profiles[0], length: 15, weight: 4, units: 'cm_kg'};
  const roundTripped = await saveSettings(DB, {
    expected_version: 1,
    settings: after.settings,
    packing_profiles: [editedProfile]
  }, 'owner');
  assert.equal(roundTripped.version, 2);
  assert.equal(roundTripped.packing_profiles[0].length, 15);
  assert.equal(roundTripped.packing_profiles[0].weight, 4);
  assert.equal(roundTripped.packing_profiles[0].units, 'cm_kg');
  assert.deepEqual(
    {...sqlite.prepare('SELECT length_value,weight_value,dimension_unit,weight_unit FROM catalog_packing_profiles').get()},
    {length_value: 15000, weight_value: 4000, dimension_unit: 'cm', weight_unit: 'kg'}
  );
});

test('an incomplete provider-neutral quote persists null unresolved totals and clear setup gaps', async () => {
  const state = await fixture();
  const quote = await createQuote(state.DB, quoteRequest(), {}, {now: 1_795_176_000});
  assert.equal(quote.status, 'incomplete');
  assert.equal(quote.shipping_cents, null);
  assert.equal(quote.handling_cents, null);
  assert.equal(quote.tax_cents, null);
  assert.equal(quote.grand_total_cents, null);
  assert.equal(quote.merchandise_subtotal_cents, 10000);
  assert.deepEqual(quote.shipping_services, [{id: 'ground', label: 'Ground'}]);
  assert.equal(quote.checkout_enabled, false);
  assert.equal(quote.checkout_status, 'Checkout not yet available');
  assert.deepEqual(new Set(quote.missing_setup), new Set(['shipping_provider', 'tax_provider']));
  const persisted = state.sqlite.prepare('SELECT status,shipping_cents,tax_cents,grand_total_cents,address_json FROM catalog_quotes WHERE id=?').get(quote.quote_id);
  assert.equal(persisted.status, 'incomplete');
  assert.equal(persisted.shipping_cents, null);
  assert.equal(persisted.tax_cents, null);
  assert.equal(persisted.grand_total_cents, null);
  assert.deepEqual(JSON.parse(persisted.address_json), address());
});

test('sale quotes fail closed when a published revision has no active-policy assessment', async () => {
  const state = await fixture({complianceDecision: null});
  const {environment} = providerEnvironment();
  await assert.rejects(
    () => readyQuote(state, environment),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 0);
});

test('a newer pending assessment invalidates new quotes, idempotent replays, and checkout reservations', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const request = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-compliance-0001'});
  const quote = await createQuote(state.DB, request, environment, {now: 1_795_176_000});
  addComplianceAssessment(state.sqlite, {decision: 'pending'});

  await assert.rejects(
    () => createQuote(state.DB, request, environment, {now: 1_795_176_010}),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
  await assert.rejects(
    () => createQuote(state.DB, quoteRequest('configuration-base-0001', {idempotency_key: 'quote-compliance-0002'}), environment, {now: 1_795_176_010}),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
  await assert.rejects(
    () => beginCheckout(state.DB, {quote_id: quote.quote_id, idempotency_key: 'checkout-compliance-0001'}, environment, {now: 1_795_176_100}),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 0);
});

test('concurrent idempotent quote recovery rechecks the active compliance assessment', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const request = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-race-recheck-0001'});
  const originalBatch = state.DB.batch.bind(state.DB);
  let injected = false;
  state.DB.batch = async (statements) => {
    if (!injected) {
      injected = true;
      state.DB.batch = originalBatch;
      await createQuote(state.DB, request, environment, {now: 1_795_176_000});
      addComplianceAssessment(state.sqlite, {decision: 'block'});
    }
    return originalBatch(statements);
  };
  await assert.rejects(
    () => createQuote(state.DB, request, environment, {now: 1_795_176_000}),
    (error) => error.status === 409 && error.details?.code === 'COMPLIANCE_CHANGED'
  );
});

test('quote trigger collision recovers only the matching committed request', async (t) => {
  const sameRequest = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-race-trigger-0001'});

  await t.test('matching request returns the concurrently committed quote', async () => {
    const state = await fixture();
    const {environment} = providerEnvironment();
    const originalBatch = state.DB.batch.bind(state.DB);
    let injected = false;
    let committed;
    state.DB.batch = async (statements) => {
      if (!injected) {
        injected = true;
        state.DB.batch = originalBatch;
        committed = await createQuote(state.DB, sameRequest, environment, {now: 1_795_176_000});
      }
      return originalBatch(statements);
    };

    const recovered = await createQuote(state.DB, sameRequest, environment, {now: 1_795_176_000});
    assert.equal(recovered.quote_id, committed.quote_id);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 1);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_idempotency_records').get().n, 1);
  });

  await t.test('different request cannot reuse the committed key', async () => {
    const state = await fixture();
    const {environment} = providerEnvironment();
    const originalBatch = state.DB.batch.bind(state.DB);
    let injected = false;
    state.DB.batch = async (statements) => {
      if (!injected) {
        injected = true;
        state.DB.batch = originalBatch;
        await createQuote(state.DB, sameRequest, environment, {now: 1_795_176_000});
      }
      return originalBatch(statements);
    };
    const differentRequest = {
      ...sameRequest,
      delivery_address: address('10003')
    };

    await assert.rejects(
      () => createQuote(state.DB, differentRequest, environment, {now: 1_795_176_000}),
      (error) => error.status === 409 && /reused with different data/i.test(error.message)
    );
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 1);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_idempotency_records').get().n, 1);
  });
});

test('quotes require the exact published Catholic sale membership and binding', async (t) => {
  const {environment} = providerEnvironment();
  const unavailable = async (state) => {
    await assert.rejects(
      () => readyQuote(state, environment),
      (error) => error.status === 409 && /no longer available/i.test(error.message)
    );
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 0);
  };

  await t.test('a valid exact Catholic sale binding is quotable and supplies the storefront title', async () => {
    const state = await fixture({membership: {public_title: 'Catholic Blue Heron'}});
    const quote = await readyQuote(state, environment);
    assert.equal(quote.status, 'ready');
    assert.equal(quote.lines[0].title, 'Catholic Blue Heron');
    const snapshot = JSON.parse(state.sqlite.prepare('SELECT snapshot_json FROM catalog_quote_lines WHERE quote_id=?').get(quote.quote_id).snapshot_json);
    assert.equal(snapshot.membership_id, state.membershipId);
    assert.equal(snapshot.membership_content_version, 1);
    assert.equal(snapshot.membership_content_hash, MEMBERSHIP_HASH);
  });

  await t.test('a display-only Catholic membership cannot quote a saleable shared revision', async () => {
    await unavailable(await fixture({membership: {offered_for_sale: false}}));
  });

  await t.test('an unbound published Catholic membership cannot quote', async () => {
    await unavailable(await fixture({membership: {bind: false}}));
  });

  await t.test('a Hebrew-only membership cannot satisfy the Catholic quote path', async () => {
    await unavailable(await fixture({membership: {storefront_id: HEBREW_STOREFRONT_ID, bind: false}}));
  });

  await t.test('an unpublished Catholic membership cannot quote', async () => {
    const state = await fixture();
    unpublishCatholicMembership(state.sqlite, state);
    assert.equal(state.sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(state.membershipId).publication_state, 'UNPUBLISHED');
    await unavailable(state);
  });

  await t.test('an archived artwork cannot quote', async () => {
    const state = await fixture();
    state.sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=? WHERE artwork_id=?').run(1_795_176_060, state.artworkId);
    await unavailable(state);
  });

  for (const field of ['content_hash', 'content_version']) {
    await t.test(`a corrupt wrong membership ${field} cannot satisfy the binding`, async () => {
      const state = await fixture();
      // Simulate a pre-guard/corrupt legacy row; current 0008 blocks this mutation in normal operation.
      state.sqlite.exec('DROP TRIGGER IF EXISTS catalog_membership_bound_content_immutable');
      if (field === 'content_hash') {
        state.sqlite.prepare('UPDATE catalog_memberships SET content_hash=? WHERE id=?').run('e'.repeat(64), state.membershipId);
      } else {
        state.sqlite.prepare('UPDATE catalog_memberships SET content_version=2 WHERE id=?').run(state.membershipId);
      }
      await unavailable(state);
    });
  }

  await t.test('a later shared revision is not quotable through the stale membership binding', async () => {
    const state = await fixture();
    republishSharedRevisionWithoutMembershipBinding(state.sqlite, state);
    await unavailable(state);
  });
});

test('membership unpublication invalidates quote replay and checkout currentness', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const request = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-membership-gate-0001'});
  const quote = await createQuote(state.DB, request, environment, {now: 1_795_176_000});
  unpublishCatholicMembership(state.sqlite, state);

  await assert.rejects(
    () => createQuote(state.DB, request, environment, {now: 1_795_176_010}),
    (error) => error.status === 409 && /catalog changed/i.test(error.message)
  );
  await assert.rejects(
    () => beginCheckout(state.DB, {
      quote_id: quote.quote_id,
      idempotency_key: 'checkout-membership-gate-0001'
    }, environment, {now: 1_795_176_100}),
    (error) => error.status === 409 && /catalog changed/i.test(error.message)
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 0);
});

test('ready quotes use exact provider totals, taxable shipping/handling, idempotency, and settings invalidation', async () => {
  const state = await fixture();
  const {environment, calls} = providerEnvironment();
  const browserAddress = {...address()};
  browserAddress.country = browserAddress.country_code;
  delete browserAddress.country_code;
  const request = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-key-0001', delivery_address: browserAddress});
  const quote = await createQuote(state.DB, request, environment, {now: 1_795_176_000});
  assert.equal(quote.status, 'ready');
  assert.equal(quote.merchandise_cents, 10000);
  assert.equal(quote.shipping_cents, 1000);
  assert.equal(quote.handling_cents, 250);
  assert.equal(quote.tax_cents, 999);
  assert.equal(quote.grand_total_cents, 12249);
  assert.equal(quote.checkout_enabled, true);
  assert.equal(calls.shipping.length, 1);
  assert.equal(calls.shipping[0].packages[0].value_scale, 1000);
  assert.equal(calls.tax[0].taxable_basis_cents, 11250);
  assert.equal(calls.tax[0].seller_shipping_cents, 1000);
  assert.equal(calls.tax[0].seller_handling_cents, 250);
  assert.equal(quote.tax_breakdown.jurisdiction_code, 'US-NY-NYC');
  assert.equal(quote.tax_breakdown.taxable_basis_cents, 11250);

  const duplicate = await createQuote(state.DB, request, environment, {now: 1_795_176_010});
  assert.equal(duplicate.quote_id, quote.quote_id);
  assert.equal(calls.shipping.length, 1);
  await assert.rejects(() => createQuote(state.DB, {
    ...request,
    delivery_address: address('10003')
  }, environment, {now: 1_795_176_010}), (error) => error.status === 409);
  await assert.rejects(
    () => createQuote(state.DB, request, environment, {now: 1_795_176_901}),
    /idempotent quote expired/i
  );

  state.sqlite.prepare('UPDATE catalog_store_settings SET version=version+1 WHERE id=1').run();
  await assert.rejects(() => beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-settings-stale'
  }, environment, {now: 1_795_176_100}), /settings changed/i);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);
});

test('packing profile facts invalidate quote replay and checkout even without a settings-version change', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const request = quoteRequest('configuration-base-0001', {idempotency_key: 'quote-packing-current-0001'});
  const quote = await createQuote(state.DB, request, environment, {now: 1_795_176_000});
  const snapshot = JSON.parse(state.sqlite.prepare(
    'SELECT snapshot_json FROM catalog_quote_lines WHERE quote_id=?'
  ).get(quote.quote_id).snapshot_json);
  assert.deepEqual(snapshot.packing_profile, {
    id: 'packing-profile-0001', version: 1, label: 'Artwork carton',
    length_value: 12000, width_value: 10500, height_value: 2250, dimension_unit: 'in',
    weight_value: 3000, weight_unit: 'lb', value_scale: 1000
  });

  state.sqlite.prepare(`UPDATE catalog_packing_profiles
    SET length_value=length_value+1,weight_value=weight_value+1
    WHERE id='packing-profile-0001'`).run();
  assert.equal(state.sqlite.prepare('SELECT version FROM catalog_store_settings WHERE id=1').get().version, 1);
  assert.equal(state.sqlite.prepare("SELECT version FROM catalog_packing_profiles WHERE id='packing-profile-0001'").get().version, 1);

  await assert.rejects(
    () => createQuote(state.DB, request, environment, {now: 1_795_176_010}),
    (error) => error.status === 409 && error.details?.code === 'STOREFRONT_OFFER_CHANGED'
  );
  await assert.rejects(
    () => beginCheckout(state.DB, {
      quote_id: quote.quote_id,
      idempotency_key: 'checkout-packing-current-0001'
    }, environment, {now: 1_795_176_100}),
    (error) => error.status === 409 && error.details?.code === 'STOREFRONT_OFFER_CHANGED'
  );
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 0);
});

test('persisted quote arithmetic and fingerprint are revalidated before checkout', async (t) => {
  const corruptions = [
    {
      name: 'quantity-only mutation',
      sql: 'UPDATE catalog_quote_lines SET quantity=quantity+1 WHERE quote_id=?'
    },
    {
      name: 'line-total mutation',
      sql: 'UPDATE catalog_quote_lines SET line_total_cents=line_total_cents+1 WHERE quote_id=?'
    },
    {
      name: 'merchandise-total mutation',
      sql: 'UPDATE catalog_quotes SET merchandise_cents=merchandise_cents+1 WHERE id=?'
    },
    {
      name: 'shipping-total mutation',
      sql: 'UPDATE catalog_quotes SET shipping_cents=shipping_cents+1 WHERE id=?'
    },
    {
      name: 'handling-total mutation',
      sql: 'UPDATE catalog_quotes SET handling_cents=handling_cents+1 WHERE id=?'
    },
    {
      name: 'tax-total mutation',
      sql: 'UPDATE catalog_quotes SET tax_cents=tax_cents+1 WHERE id=?'
    },
    {
      name: 'grand-total mutation',
      sql: 'UPDATE catalog_quotes SET grand_total_cents=grand_total_cents+1 WHERE id=?'
    },
    {
      name: 'catalog-fingerprint mutation',
      sql: "UPDATE catalog_quotes SET catalog_version='tampered-catalog-version' WHERE id=?"
    },
    {
      name: 'non-object line snapshot',
      sql: "UPDATE catalog_quote_lines SET snapshot_json='null' WHERE quote_id=?"
    }
  ];

  for (const [index, corruption] of corruptions.entries()) {
    await t.test(corruption.name, async () => {
      const state = await fixture();
      const {environment, calls} = providerEnvironment();
      const quote = await readyQuote(state, environment, {
        idempotency_key: `quote-integrity-${String(index).padStart(2, '0')}`
      });
      simulatePreGuardQuoteCorruption(state.sqlite);
      state.sqlite.prepare(corruption.sql).run(quote.quote_id);

      await assert.rejects(
        () => beginCheckout(state.DB, {
          quote_id: quote.quote_id,
          idempotency_key: `checkout-integrity-${String(index).padStart(2, '0')}`
        }, environment, {now: 1_795_176_100}),
        (error) => error.status === 409 && error.details?.code === 'QUOTE_INTEGRITY_CHANGED'
      );
      assert.equal(calls.sessions.length, 0);
      assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);
      assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 0);
      assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_attempts').get().n, 0);
    });
  }

  await t.test('a legitimate persisted quote still reaches checkout', async () => {
    const state = await fixture();
    const {environment, calls} = providerEnvironment();
    const checkout = await checkedOut(state, environment, {checkoutKey: 'checkout-integrity-valid-0001'});
    assert.equal(checkout.payment_status, 'pending');
    assert.equal(calls.sessions.length, 1);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 1);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 1);
  });
});

test('shared physical stock is aggregated across frame choices and multi-unit shipping needs an explicit strategy', async () => {
  const one = await fixture({stock: 1});
  const providers = providerEnvironment();
  await assert.rejects(() => createQuote(one.DB, quoteRequest('configuration-base-0001', {
    items: [
      {artwork_id: 'art-001', configuration_id: 'configuration-base-0001', quantity: 1},
      {artwork_id: 'art-001', configuration_id: 'configuration-frame-0001', quantity: 1}
    ]
  }), providers.environment), /shared artwork stock/i);
  assert.equal(one.sqlite.prepare('SELECT count(*) AS n FROM catalog_quotes').get().n, 0);

  const noStrategy = await fixture({stock: 2, packingStrategy: null});
  const quote = await createQuote(noStrategy.DB, quoteRequest('configuration-base-0001', {
    items: [{artwork_id: 'art-001', configuration_id: 'configuration-base-0001', quantity: 2}]
  }), providers.environment);
  assert.equal(quote.status, 'incomplete');
  assert.equal(quote.shipping_cents, null);
  assert.equal(quote.grand_total_cents, null);
  assert(quote.missing_setup.includes('multi_item_packing_strategy'));
  assert.equal(providers.calls.shipping.length, 0);
});

test('checkout is idempotent, aggregates reservations, and never trusts a provider redirect alone', async () => {
  const state = await fixture({stock: 3});
  const {environment, calls} = providerEnvironment();
  const first = await checkedOut(state, environment, {quoteOverrides: {
    items: [
      {artwork_id: 'art-001', configuration_id: 'configuration-base-0001', quantity: 1},
      {artwork_id: 'art-001', configuration_id: 'configuration-frame-0001', quantity: 1}
    ]
  }});
  assert.equal(first.payment_status, 'pending');
  assert.equal(first.checkout_url, first.hosted_url);
  assert.match(first.hosted_url, /^https:\/\/checkout\.example\.test\//);
  const duplicate = await beginCheckout(state.DB, {
    quote_id: first.quote.quote_id,
    idempotency_key: 'checkout-key-0001'
  }, environment, {now: 1_795_176_120});
  assert.equal(duplicate.order_id, first.order_id);
  assert.equal(duplicate.idempotent, true);
  assert.equal(duplicate.checkout_url, first.checkout_url);
  assert.equal(calls.sessions.length, 1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 1);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_inventory_reservations').get().n, 1);
  assert.equal(state.sqlite.prepare('SELECT quantity FROM catalog_inventory_reservations').get().quantity, 2);
  assert.equal(state.sqlite.prepare('SELECT reserved_stock FROM catalog_inventory').get().reserved_stock, 2);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'pending');
  assert.equal(state.sqlite.prepare(`SELECT count(*) AS n FROM commerce_context_bindings
    WHERE storefront_id=? AND resource_type IN ('quote','order')`).get(CATHOLIC_STOREFRONT_ID).n, 2);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_quote_line_origins WHERE quote_id=?').get(first.quote.quote_id).n, 2);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM commerce_order_line_origins WHERE order_id=?').get(first.order_id).n, 2);
  assert.equal(state.sqlite.prepare("SELECT count(*) AS n FROM commerce_resource_origin_seals WHERE source_kind='RUNTIME_EXACT'").get().n, 2);
  assert.equal(state.sqlite.prepare(`SELECT count(*) AS n
    FROM catalog_order_lines ordered JOIN catalog_quote_lines quoted
      ON quoted.quote_id=? AND quoted.line_number=ordered.line_number
    WHERE ordered.order_id=? AND ordered.snapshot_json IS quoted.snapshot_json`).get(first.quote.quote_id, first.order_id).n, 2);

  const otherQuote = await readyQuote(state, environment, {idempotency_key: 'quote-key-other'});
  await assert.rejects(() => beginCheckout(state.DB, {
    quote_id: otherQuote.quote_id,
    idempotency_key: 'checkout-key-0001'
  }, environment), (error) => error.status === 409);
});

test('concurrent checkout recovery requires sealed origin before stale-offer cancellation side effects', async () => {
  const state = await fixture({stock: 2});
  const {environment, calls} = providerEnvironment();
  const checkout = await checkedOut(state, environment, {checkoutKey: 'checkout-origin-race-0001'});
  const quotedInventoryVersion = JSON.parse(state.sqlite.prepare(
    'SELECT snapshot_json FROM catalog_quote_lines WHERE quote_id=? AND line_number=0'
  ).get(checkout.quote.quote_id).snapshot_json).inventory_version;
  state.sqlite.prepare('UPDATE catalog_inventory SET version=? WHERE artwork_id=?').run(quotedInventoryVersion, state.artworkId);
  state.sqlite.exec('DROP TRIGGER commerce_origin_seal_immutable_delete');
  state.sqlite.prepare("DELETE FROM commerce_resource_origin_seals WHERE resource_type='order' AND resource_id=?").run(checkout.order_id);
  state.sqlite.exec('DROP TRIGGER catalog_quote_immutable_update');
  state.sqlite.prepare("UPDATE catalog_quotes SET status='ready' WHERE id=?").run(checkout.quote.quote_id);
  state.sqlite.exec('DROP TRIGGER catalog_membership_state_transition_guard');

  const existingLookup = 'SELECT id,order_number,quote_id,payment_status,provider_reference,delivery_json FROM catalog_orders WHERE idempotency_key=?';
  let hideInitialExisting = true;
  let interleaved = false;
  const racingDatabase = {
    ...state.DB,
    prepare(sql) {
      const statement = state.DB.prepare(sql);
      if (sql !== existingLookup) return statement;
      return {
        bind(...values) {
          const bound = statement.bind(...values);
          return {
            run() { return bound.run(); },
            all() { return bound.all(); },
            first() {
              if (hideInitialExisting) {
                hideInitialExisting = false;
                return null;
              }
              return bound.first();
            }
          };
        }
      };
    },
    async batch(statements) {
      if (!interleaved) {
        interleaved = true;
        state.sqlite.prepare("UPDATE catalog_memberships SET publication_state='UNPUBLISHED' WHERE id=?").run(state.membershipId);
      }
      return state.DB.batch(statements);
    }
  };
  const cancellationsBefore = calls.cancels.length;
  await assert.rejects(() => beginCheckout(racingDatabase, {
    quote_id: checkout.quote.quote_id,
    idempotency_key: 'checkout-origin-race-0001'
  }, environment, {now: 1_795_176_120}), (error) => error?.details?.code === 'COMMERCE_ORIGIN_UNSEALED');
  assert.equal(interleaved, true);
  assert.equal(calls.cancels.length, cancellationsBefore);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(checkout.order_id).payment_status, 'pending');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts WHERE order_id=?').get(checkout.order_id).status, 'ready');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations WHERE order_id=?').get(checkout.order_id).state, 'active');
});

test('withdrawn or stale Catholic offers remain closed throughout the in-flight payment lifecycle', async (t) => {
  await t.test('unpublish before checkout replay cancels the hosted session and releases stock', async () => {
    const state = await fixture();
    const {environment,calls} = providerEnvironment();
    const checkout = await checkedOut(state, environment, {checkoutKey: 'checkout-withdraw-replay-0001'});
    unpublishCatholicMembership(state.sqlite, state);

    await assert.rejects(() => beginCheckout(state.DB, {
      quote_id: checkout.quote.quote_id,
      idempotency_key: 'checkout-withdraw-replay-0001'
    }, environment, {now: 1_795_176_120}),
    (error) => error.status === 409 && error.details?.code === 'STOREFRONT_OFFER_CHANGED');
    assert.equal(calls.cancels.length, 1);
    assert.equal(calls.cancels[0].reason, 'listing_offer_changed');
    assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'expired');
    assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
    assert.equal(state.sqlite.prepare('SELECT reserved_stock FROM catalog_inventory').get().reserved_stock, 0);
    assert.equal(JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json).checkout_url, undefined);
  });

  await t.test('an unconfirmed replay cancellation withholds the URL and keeps stock reserved for review', async () => {
    const state = await fixture();
    const {environment} = providerEnvironment();
    const checkout = await checkedOut(state, environment, {checkoutKey: 'checkout-withdraw-replay-review-0001'});
    unpublishCatholicMembership(state.sqlite, state);
    const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
    environment.PAYMENT_PROVIDER.fetch = async (request) => {
      if (new URL(request.url).pathname === '/sessions/cancel') throw new Error('cancellation timeout');
      return originalFetch(request);
    };

    await assert.rejects(() => beginCheckout(state.DB, {
      quote_id: checkout.quote.quote_id,
      idempotency_key: 'checkout-withdraw-replay-review-0001'
    }, environment, {now: 1_795_176_120}),
    (error) => error.status === 503 && error.details?.code === 'PAYMENT_SESSION_REVIEW');
    assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
    assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'uncertain');
    assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
    assert.equal(state.sqlite.prepare('SELECT reserved_stock FROM catalog_inventory').get().reserved_stock, 1);
    assert.equal(JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json).checkout_url, undefined);
  });

  await t.test('unpublish during provider creation cancels and withholds the new hosted session', async () => {
    const state = await fixture();
    const {environment,calls} = providerEnvironment();
    const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
    environment.PAYMENT_PROVIDER.fetch = async (request) => {
      if (new URL(request.url).pathname === '/sessions') unpublishCatholicMembership(state.sqlite, state);
      return originalFetch(request);
    };
    const quote = await readyQuote(state, environment);
    await assert.rejects(() => beginCheckout(state.DB, {
      quote_id: quote.quote_id,
      idempotency_key: 'checkout-withdraw-provider-race-0001'
    }, environment, {now: 1_795_176_100}),
    (error) => error.status === 409 && error.details?.code === 'STOREFRONT_OFFER_CHANGED');
    assert.equal(calls.sessions.length, 1);
    assert.equal(calls.cancels.length, 1);
    assert.equal(calls.cancels[0].reason, 'listing_offer_changed');
    assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'expired');
    assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
    assert.equal(JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json).checkout_url, undefined);
  });

  await t.test('stale republish during provider creation cannot finalize a hosted URL', async () => {
    const state = await fixture();
    const {environment,calls} = providerEnvironment();
    const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
    environment.PAYMENT_PROVIDER.fetch = async (request) => {
      if (new URL(request.url).pathname === '/sessions') republishSharedRevisionWithoutMembershipBinding(state.sqlite, state);
      return originalFetch(request);
    };
    const quote = await readyQuote(state, environment);
    await assert.rejects(() => beginCheckout(state.DB, {
      quote_id: quote.quote_id,
      idempotency_key: 'checkout-stale-provider-race-0001'
    }, environment, {now: 1_795_176_100}),
    (error) => error.status === 409 && error.details?.code === 'STOREFRONT_OFFER_CHANGED');
    assert.equal(calls.sessions.length, 1);
    assert.equal(calls.cancels.length, 1);
    assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'expired');
    assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
  });

  for (const status of ['paid','authorized']) {
    await t.test(`unpublish before a verified ${status} webhook preserves stock for manual review`, async () => {
      const state = await fixture();
      const {environment} = providerEnvironment();
      const checkout = await checkedOut(state, environment, {checkoutKey: `checkout-withdraw-${status}-0001`});
      unpublishCatholicMembership(state.sqlite, state);
      environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
        event_id: `event-withdraw-${status}-0001`,
        event_type: status === 'paid' ? 'payment.completed' : 'payment.authorized',
        status
      });
      const result = await handlePaymentWebhook(state.DB, webhookRequest(`withdraw-${status}`), environment, {now: 1_795_176_200});
      assert.deepEqual(result, {accepted: true, duplicate: false, manual_review: true});
      assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
      assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'uncertain');
      assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
      assert.deepEqual(
        {...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},
        {physical_stock: 1, reserved_stock: 1}
      );
      assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n, 1);
    });
  }

  await t.test('a stale republish before paid webhook cannot commit the reservation', async () => {
    const state = await fixture();
    const {environment} = providerEnvironment();
    const checkout = await checkedOut(state, environment, {checkoutKey: 'checkout-stale-paid-0001'});
    republishSharedRevisionWithoutMembershipBinding(state.sqlite, state);
    environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {event_id: 'event-stale-paid-0001'});
    const result = await handlePaymentWebhook(state.DB, webhookRequest('stale-paid'), environment, {now: 1_795_176_200});
    assert.equal(result.manual_review, true);
    assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
    assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
    assert.deepEqual(
      {...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},
      {physical_stock: 1, reserved_stock: 1}
    );
  });
});

test('a compliance hold created during hosted-session creation cancels and withholds checkout', async () => {
  const state = await fixture();
  const {environment,calls} = providerEnvironment();
  const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
  environment.PAYMENT_PROVIDER.fetch = async (request) => {
    if (new URL(request.url).pathname === '/sessions') addComplianceAssessment(state.sqlite,{decision:'block'});
    return originalFetch(request);
  };
  const quote = await readyQuote(state,environment);
  await assert.rejects(() => beginCheckout(state.DB,{
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-compliance-race-0001'
  },environment,{now:1_795_176_100}),
  (error) => error.status===409 && error.details?.code==='COMPLIANCE_CHANGED');
  assert.equal(calls.sessions.length,1);
  assert.equal(calls.cancels.length,1);
  assert.equal(calls.cancels[0].reason,'listing_compliance_changed');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status,'expired');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status,'failed');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state,'released');
  const delivery=JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json);
  assert.equal(delivery.checkout_url,undefined);
});

test('an unconfirmed compliance-race cancellation withholds the URL and keeps inventory reserved for review', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
  environment.PAYMENT_PROVIDER.fetch = async (request) => {
    const path = new URL(request.url).pathname;
    if (path === '/sessions') addComplianceAssessment(state.sqlite,{decision:'block'});
    if (path === '/sessions/cancel') throw new Error('cancellation timeout');
    return originalFetch(request);
  };
  const quote = await readyQuote(state,environment);
  await assert.rejects(() => beginCheckout(state.DB,{
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-cancel-uncertain-0001'
  },environment,{now:1_795_176_100}),
  (error) => error.status===503 && error.details?.code==='PAYMENT_SESSION_REVIEW');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status,'session_uncertain');
  const attempt=state.sqlite.prepare('SELECT status,provider_session_id FROM catalog_payment_attempts').get();
  assert.equal(attempt.status,'uncertain');
  assert.match(attempt.provider_session_id,/^session-/);
  assert.equal(state.sqlite.prepare('SELECT provider_reference FROM catalog_orders').get().provider_reference,attempt.provider_session_id);
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state,'active');
  const delivery=JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json);
  assert.equal(delivery.checkout_url,undefined);
});

test('a verified terminal webhook during hosted-session creation prevents URL finalization and replay', async () => {
  const state = await fixture();
  const {environment,calls} = providerEnvironment();
  const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
  environment.PAYMENT_PROVIDER.fetch = async (request) => {
    if (new URL(request.url).pathname === '/sessions') {
      const body = await request.clone().json();
      environment.PAYMENT_PROVIDER.event = {
        verified: true, provider: 'testpay', event_id: 'event-failed-during-session-0001',
        order_id: body.order_id, event_type: 'payment.failed', status: 'failed',
        amount_cents: body.amount_cents, currency: body.currency,
        merchant_reference: body.merchant_reference, mode: body.mode, occurred_at: 1_795_176_101
      };
      await handlePaymentWebhook(state.DB, webhookRequest('failed-during-session'), environment, {now: 1_795_176_101});
    }
    return originalFetch(request);
  };
  const quote = await readyQuote(state, environment);
  await assert.rejects(() => beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-failed-race-0001'
  }, environment, {now: 1_795_176_100}),
  (error) => error.status === 409 && error.details?.code === 'PAYMENT_STATE_CHANGED');
  assert.equal(calls.sessions.length, 1);
  assert.equal(calls.cancels.length, 1);
  assert.equal(calls.cancels[0].reason, 'payment_state_changed');
  const order = state.sqlite.prepare('SELECT id,payment_status,delivery_json FROM catalog_orders').get();
  assert.equal(order.payment_status, 'failed');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'failed');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
  assert.equal(JSON.parse(order.delivery_json).checkout_url, undefined);

  const replay = await beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-failed-race-0001'
  }, environment, {now: 1_795_176_120});
  assert.equal(replay.idempotent, true);
  assert.equal(replay.payment_status, 'failed');
  assert.equal(replay.checkout_url, null);
  assert.equal(replay.hosted_url, null);
  assert.equal(JSON.parse(state.sqlite.prepare('SELECT delivery_json FROM catalog_orders WHERE id=?').get(order.id).delivery_json).checkout_url, undefined);
});

test('an early refund during hosted-session creation remains manual review and never gains a URL', async () => {
  const state = await fixture();
  const {environment,calls} = providerEnvironment();
  const originalFetch = environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
  environment.PAYMENT_PROVIDER.fetch = async (request) => {
    if (new URL(request.url).pathname === '/sessions') {
      const body = await request.clone().json();
      environment.PAYMENT_PROVIDER.event = {
        verified: true, provider: 'testpay', event_id: 'event-refund-during-session-0001',
        order_id: body.order_id, event_type: 'payment.refunded', status: 'refunded',
        amount_cents: body.amount_cents, currency: body.currency,
        merchant_reference: body.merchant_reference, mode: body.mode, occurred_at: 1_795_176_101
      };
      await handlePaymentWebhook(state.DB, webhookRequest('refund-during-session'), environment, {now: 1_795_176_101});
    }
    return originalFetch(request);
  };
  const quote = await readyQuote(state, environment);
  await assert.rejects(() => beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-refund-race-0001'
  }, environment, {now: 1_795_176_100}),
  (error) => error.status === 409 && error.details?.code === 'PAYMENT_STATE_CHANGED');
  assert.equal(calls.cancels.length, 1);
  const order = state.sqlite.prepare('SELECT payment_status,delivery_json FROM catalog_orders').get();
  assert.equal(order.payment_status, 'session_uncertain');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'uncertain');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
  assert.equal(JSON.parse(order.delivery_json).checkout_url, undefined);
  const replay = await beginCheckout(state.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-refund-race-0001'
  }, environment, {now: 1_795_176_120});
  assert.equal(replay.checkout_url, null);
  assert.equal(replay.payment_status, 'session_uncertain');
});

test('verified payment webhooks commit once, deduplicate events, and support protected order/tracking views', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout);
  state.sqlite.prepare(
    "UPDATE catalog_store_settings SET version=version+1,payment_status='live',payment_mode='live',config_json=? WHERE id=1"
  ).run(JSON.stringify({packing_strategy: 'separate_packages', payment_merchant_reference: 'rotated-merchant'}));
  const first = await handlePaymentWebhook(state.DB, webhookRequest('paid-1'), environment, {now: 1_795_176_200});
  assert.deepEqual(first, {accepted: true, duplicate: false, manual_review: false});
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()}, {physical_stock: 0, reserved_stock: 0});
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'committed');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'paid');

  const duplicate = await handlePaymentWebhook(state.DB, webhookRequest('paid-1'), environment, {now: 1_795_176_210});
  assert.deepEqual(duplicate, {accepted: true, duplicate: true});
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()}, {physical_stock: 0, reserved_stock: 0});
  await assert.rejects(
    () => handlePaymentWebhook(state.DB, webhookRequest('paid-1-divergent-payload'), environment, {now: 1_795_176_211}),
    (error) => error.status === 409 && /conflicts with prior evidence/.test(error.message)
  );

  const listed = await listOrders(state.DB, {page: 1, status: 'paid'});
  assert.equal(listed.pagination.total_pages, 1);
  assert.equal(listed.items[0].total_cents, checkout.amount_cents);
  const catholicOrders = await listOrders(state.DB, {page: 1, status: 'paid', storefront_key: 'CATHOLIC_CHRISTIAN'});
  assert.equal(catholicOrders.items.some((item) => item.id === checkout.order_id), true);
  const hebrewOrders = await listOrders(state.DB, {page: 1, status: 'paid', storefront_key: 'HEBREW_JEWISH'});
  assert.equal(hebrewOrders.items.length, 0);
  await assert.rejects(() => listOrders(state.DB, {storefront_key: 'BOTH'}), (error) => error.status === 400);
  assert.equal(listed.items[0].lines[0].title, 'Blue Heron');
  assert.equal(listed.items[0].lines[0].configuration_label, 'Unframed');
  const tracked = await updateTracking(state.DB, checkout.order_id, {tracking: 'TRACK-0001'}, 'owner');
  assert.equal(tracked.tracking, 'TRACK-0001');
  assert.equal(tracked.fulfillment_status, 'unfulfilled');
  assert.equal((await getOrder(state.DB, checkout.order_id)).tracking, 'TRACK-0001');

  const storedEvent = state.sqlite.prepare('SELECT provider,payload_hash FROM catalog_payment_events').get();
  state.sqlite.exec('DROP TRIGGER commerce_origin_seal_immutable_delete');
  state.sqlite.prepare("DELETE FROM commerce_resource_origin_seals WHERE resource_type='order' AND resource_id=?").run(checkout.order_id);
  state.sqlite.prepare(`INSERT INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES('quarantined-paid-event-0001','payment_event','quarantined-paid-event-resource-0001','UNBOUND_PARENT',?,?)`).run(
    'e'.repeat(64),
    JSON.stringify({order_id: checkout.order_id, event_provider: storedEvent.provider, event_payload_hash: storedEvent.payload_hash})
  );
  state.sqlite.prepare(`INSERT INTO commerce_payment_event_exception_links(provider,provider_event_id,exception_id)
    SELECT provider,provider_event_id,'quarantined-paid-event-0001' FROM catalog_payment_events`).run();
  await assert.rejects(
    () => handlePaymentWebhook(state.DB, webhookRequest('paid-1'), environment, {now: 1_795_176_212}),
    (error) => error?.details?.code === 'COMMERCE_ORIGIN_UNSEALED'
  );
});

test('a verified partial refund is durably recorded for manual review without rewriting a completed payment', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout);
  await handlePaymentWebhook(state.DB, webhookRequest('paid-before-partial-refund'), environment);

  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
    event_id: 'event-partial-refund-0001',
    event_type: 'charge.refunded',
    status: 'partial_refund',
    refunded_amount_cents: 1000
  });
  const result = await handlePaymentWebhook(state.DB, webhookRequest('partial-refund'), environment);

  assert.deepEqual(result, {accepted: true, duplicate: false, manual_review: true});
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'paid');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'complete');
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n, 2);
  const audit = state.sqlite.prepare("SELECT details_json FROM catalog_audit_events WHERE action='partial_refund_manual_review'").get();
  assert.equal(JSON.parse(audit.details_json).refunded_amount_cents, 1000);
});

test('a partial refund received before settlement makes the order uncertain and preserves inventory', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
    event_id: 'event-early-partial-refund-0001',
    event_type: 'charge.refunded',
    status: 'partial_refund',
    refunded_amount_cents: 1000
  });
  const result = await handlePaymentWebhook(state.DB, webhookRequest('early-partial-refund'), environment);

  assert.equal(result.manual_review, true);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status, 'uncertain');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
  assert.deepEqual(
    {...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},
    {physical_stock: 1, reserved_stock: 1}
  );
});

test('concurrent paid and failed webhooks cannot diverge payment state from inventory', async () => {
  async function scenario(executionOrder) {
    const state=await fixture();
    const {environment}=providerEnvironment();
    const checkout=await checkedOut(state,environment);
    const events={
      'race-paid':paymentEvent(checkout,{event_id:`event-race-paid-${executionOrder.join('')}`}),
      'race-failed':paymentEvent(checkout,{
        event_id:`event-race-failed-${executionOrder.join('')}`,
        event_type:'payment.failed',status:'failed'
      })
    };
    const providerFetch=environment.PAYMENT_PROVIDER.fetch.bind(environment.PAYMENT_PROVIDER);
    environment.PAYMENT_PROVIDER.fetch=async (request) => {
      if(new URL(request.url).pathname==='/webhooks/verify'){
        const input=JSON.parse(await request.text());
        return Response.json(events[input.event_id]);
      }
      return providerFetch(request);
    };
    const originalBatch=state.DB.batch.bind(state.DB);
    const queued=[];
    let collecting=true;
    let markFirstBatchQueued;
    const firstBatchQueued=new Promise((resolve) => { markFirstBatchQueued=resolve; });
    state.DB.batch=(statements) => {
      if(!collecting)return originalBatch(statements);
      return new Promise((resolve,reject) => {
        queued.push({statements,resolve,reject});
        if(queued.length===1)markFirstBatchQueued();
        if(queued.length===2){
          collecting=false;
          queueMicrotask(async () => {
            for(const entry of queued){
              try{entry.resolve(await originalBatch(entry.statements));}
              catch(error){entry.reject(error);}
            }
          });
        }
      });
    };
    const handlers=[
      () => handlePaymentWebhook(state.DB,webhookRequest('race-paid'),environment),
      () => handlePaymentWebhook(state.DB,webhookRequest('race-failed'),environment)
    ];
    const pending=[];
    pending[executionOrder[0]]=handlers[executionOrder[0]]();
    await firstBatchQueued;
    pending[executionOrder[1]]=handlers[executionOrder[1]]();
    const [paidResult,failedResult]=await Promise.all(pending);
    assert.equal(paidResult.accepted,true);
    assert.equal(failedResult.accepted,true);
    assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n,2);
    assert.equal(state.sqlite.prepare("SELECT count(*) AS n FROM catalog_audit_events WHERE action='payment_state_race_manual_review'").get().n,1);
    return {
      order:state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status,
      reservation:state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state,
      inventory:{...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},
      attempt:state.sqlite.prepare('SELECT status FROM catalog_payment_attempts').get().status
    };
  }
  const paidFirst=await scenario([0,1]);
  assert.deepEqual(paidFirst,{order:'paid',reservation:'committed',inventory:{physical_stock:0,reserved_stock:0},attempt:'complete'});
  const failedFirst=await scenario([1,0]);
  assert.deepEqual(failedFirst,{order:'session_uncertain',reservation:'released',inventory:{physical_stock:1,reserved_stock:0},attempt:'uncertain'});
});

test('a verified refund delivered before paid is preserved for manual reconciliation', async () => {
  const state=await fixture();
  const {environment}=providerEnvironment();
  const checkout=await checkedOut(state,environment);
  environment.PAYMENT_PROVIDER.event=paymentEvent(checkout,{
    event_id:'event-refund-before-paid-0001',event_type:'payment.refunded',status:'refunded'
  });
  const refund=await handlePaymentWebhook(state.DB,webhookRequest('refund-before-paid'),environment);
  assert.equal(refund.manual_review,true);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status,'session_uncertain');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state,'active');
  environment.PAYMENT_PROVIDER.event=paymentEvent(checkout,{
    event_id:'event-paid-after-refund-0002',event_type:'payment.completed',status:'paid'
  });
  const paid=await handlePaymentWebhook(state.DB,webhookRequest('paid-after-refund'),environment);
  assert.equal(paid.manual_review,true);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status,'session_uncertain');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state,'active');
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},{physical_stock:1,reserved_stock:1});
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n,2);
  assert.equal(state.sqlite.prepare("SELECT count(*) AS n FROM catalog_audit_events WHERE action='early_refund_manual_review'").get().n,1);
});

test('a newer compliance block prevents payment from committing inventory and requires manual review', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  addComplianceAssessment(state.sqlite, {decision: 'block'});
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {event_id: 'event-compliance-block-0001'});

  const result = await handlePaymentWebhook(state.DB, webhookRequest('compliance-block-paid'), environment, {now: 1_795_176_200});
  assert.deepEqual(result, {accepted: true, duplicate: false, manual_review: true});
  assert.deepEqual(
    {...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()},
    {physical_stock: 1, reserved_stock: 1}
  );
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(
    state.sqlite.prepare("SELECT count(*) AS n FROM catalog_audit_events WHERE action='compliance_payment_manual_review'").get().n,
    1
  );
});

test('a newer compliance block also prevents an authorization transition', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  addComplianceAssessment(state.sqlite, {decision: 'block'});
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
    event_id: 'event-compliance-authorized-0001',
    event_type: 'payment.authorized',
    status: 'authorized'
  });

  const result = await handlePaymentWebhook(state.DB, webhookRequest('compliance-block-authorized'), environment);
  assert.equal(result.manual_review, true);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
});

test('database guards atomically reject stale quote, checkout, reservation, and payment writes', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  addComplianceAssessment(state.sqlite, {decision: 'block'});
  assert.throws(() => state.sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,99,?,?,?,?,?,?,?)`).run(
    checkout.quote.quote_id,state.artworkId,state.revisionId,state.baseConfiguration,1,10_000,10_000,
    JSON.stringify({revision_id:state.revisionId})
  ), /COMPLIANCE_CHANGED|QUOTE_LINES_CLOSED|QUOTE_LINE_ORIGIN_INVALID|QUOTE_ORIGIN_SEALED/);
  assert.throws(() => state.sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,99,?,?,?,?,?,?)`).run(
    checkout.order_id,state.artworkId,state.baseConfiguration,1,10_000,10_000,
    JSON.stringify({revision_id:state.revisionId})
  ), /COMPLIANCE_CHANGED|ORDER_LINES_CLOSED|ORDER_LINE_ORIGIN_INVALID/);
  assert.throws(() => state.sqlite.prepare("UPDATE catalog_inventory_reservations SET state='committed' WHERE order_id=?").run(checkout.order_id), /COMPLIANCE_CHANGED/);
  assert.throws(() => state.sqlite.prepare("UPDATE catalog_orders SET payment_status='authorized' WHERE id=?").run(checkout.order_id), /COMPLIANCE_CHANGED/);
  state.sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('attempt-race-guard-0001',?,'testpay','sandbox','creating','payment-race-guard-0001')`).run(checkout.order_id);
  assert.throws(() => state.sqlite.prepare("UPDATE catalog_payment_attempts SET status='ready' WHERE id='attempt-race-guard-0001'").run(), /COMPLIANCE_CHANGED/);
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations WHERE order_id=?').get(checkout.order_id).state, 'active');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders WHERE id=?').get(checkout.order_id).payment_status, 'pending');
});

test('failed payment releases once and a later verified success is manual review without overselling', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
    event_id: 'event-failed-0001', event_type: 'payment.failed', status: 'failed'
  });
  await handlePaymentWebhook(state.DB, webhookRequest('failed-1'), environment);
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()}, {physical_stock: 1, reserved_stock: 0});
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'failed');
  assert.equal((await handlePaymentWebhook(state.DB, webhookRequest('failed-1'), environment)).duplicate, true);

  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {
    event_id: 'event-late-paid-0002', event_type: 'payment.completed', status: 'paid'
  });
  const late = await handlePaymentWebhook(state.DB, webhookRequest('late-paid-2'), environment);
  assert.equal(late.manual_review, true);
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()}, {physical_stock: 1, reserved_stock: 0});
  assert.equal(state.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'released');
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(state.sqlite.prepare("SELECT count(*) AS n FROM catalog_audit_events WHERE action='late_payment_manual_review'").get().n, 1);
});

test('expired quotes and uncertain hosted sessions create no unsafe release or false payment success', async () => {
  const expiredState = await fixture();
  const providers = providerEnvironment();
  const quote = await readyQuote(expiredState, providers.environment, {}, {now: 1_795_176_000});
  await assert.rejects(() => beginCheckout(expiredState.DB, {
    quote_id: quote.quote_id,
    idempotency_key: 'checkout-expired-0001'
  }, providers.environment, {now: 1_795_176_901}), /expired/i);
  assert.equal(expiredState.sqlite.prepare('SELECT count(*) AS n FROM catalog_orders').get().n, 0);

  const uncertainState = await fixture();
  const uncertainProviders = providerEnvironment();
  uncertainProviders.environment.PAYMENT_PROVIDER.fetch = async (request) => {
    if (new URL(request.url).pathname === '/sessions') throw new Error('provider timeout');
    return Response.json({verified: false});
  };
  const uncertainQuote = await readyQuote(uncertainState, uncertainProviders.environment);
  await assert.rejects(() => beginCheckout(uncertainState.DB, {
    quote_id: uncertainQuote.quote_id,
    idempotency_key: 'checkout-timeout-0001'
  }, uncertainProviders.environment, {now: 1_795_176_100}), /outcome is uncertain/i);
  assert.equal(uncertainState.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(uncertainState.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
  assert.equal(uncertainState.sqlite.prepare('SELECT reserved_stock FROM catalog_inventory').get().reserved_stock, 1);

  const redirectState = await fixture();
  const redirectProviders = providerEnvironment();
  redirectProviders.environment.PAYMENT_PROVIDER.fetch = async (request) => {
    const body = await request.json();
    return Response.json({
      session_id: `session-${body.order_id}`,
      hosted_url: 'http://unverified.example.test/checkout',
      order_id: body.order_id,
      amount_cents: body.amount_cents,
      currency: body.currency,
      mode: body.mode,
      merchant_reference: body.merchant_reference
    });
  };
  const redirectQuote = await readyQuote(redirectState, redirectProviders.environment);
  await assert.rejects(() => beginCheckout(redirectState.DB, {
    quote_id: redirectQuote.quote_id,
    idempotency_key: 'checkout-redirect-0001'
  }, redirectProviders.environment, {now: 1_795_176_100}), /outcome is uncertain/i);
  assert.equal(redirectState.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'session_uncertain');
  assert.equal(redirectState.sqlite.prepare('SELECT state FROM catalog_inventory_reservations').get().state, 'active');
});

test('unverified or mismatched webhook payloads cannot change orders', async () => {
  const state = await fixture();
  const {environment} = providerEnvironment();
  const checkout = await checkedOut(state, environment);
  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {verified: false});
  await assert.rejects(() => handlePaymentWebhook(state.DB, webhookRequest('unverified'), environment), (error) => error.status === 401);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'pending');
  assert.equal(state.sqlite.prepare('SELECT reserved_stock FROM catalog_inventory').get().reserved_stock, 1);

  environment.PAYMENT_PROVIDER.event = paymentEvent(checkout, {event_id: 'event-wrong-amount', amount_cents: checkout.amount_cents + 1});
  await assert.rejects(() => handlePaymentWebhook(state.DB, webhookRequest('wrong-amount'), environment), (error) => error.status === 409);
  assert.equal(state.sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n, 0);
  assert.equal(state.sqlite.prepare('SELECT payment_status FROM catalog_orders').get().payment_status, 'pending');
});
