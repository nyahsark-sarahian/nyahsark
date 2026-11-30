import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {
  getSettings, saveSettings, createQuote, beginCheckout, handlePaymentWebhook,
  listOrders, getOrder, updateTracking
} from '../src/commerce.js';

const migrationNames = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql'
];
const migrations = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));

function randomKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const value of bytes) binary += String.fromCharCode(value);
  return btoa(binary);
}

const SENSITIVE_ENV = {
  SENSITIVE_DATA_ACTIVE_KEY_ID: 'test-primary',
  SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'test-primary': randomKey()})
};

function d1() {
  const sqlite = new DatabaseSync(':memory:');
  for (const sql of migrations) sqlite.exec(sql);
  const wrap = (sql, values = []) => ({
    sql,
    values,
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

function seedArtwork(sqlite, stock = 1, complianceDecision = 'allow') {
  const artworkId = 'artwork-internal-0001';
  const revisionId = 'revision-published-0001';
  const baseConfiguration = 'configuration-base-0001';
  const frameConfiguration = 'configuration-frame-0001';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, 'art-001');
  sqlite.prepare(
    `INSERT INTO catalog_artwork_revisions(
       id,artwork_id,revision_number,source,title,description,category,base_price_cents,
       width_eighths,height_eighths,offered_for_sale,snapshot_json,content_hash,actor
     ) VALUES(?,?,1,'admin','Blue Heron','Original painting','Wildlife',10000,80,64,1,?,?,?)`
  ).run(revisionId, artworkId, JSON.stringify({title: 'Blue Heron'}), 'content-hash-000000000001', 'test');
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
  return {artworkId, revisionId, baseConfiguration, frameConfiguration};
}

async function fixture({stock = 1, payment = true, packingStrategy = 'separate_packages', complianceDecision = 'allow'} = {}) {
  const state = d1();
  await saveSettings(state.DB, settingsPayload(), 'test', SENSITIVE_ENV);
  const config = {
    packing_strategy: packingStrategy,
    tax_registration_reference: 'ny-registration-1',
    payment_merchant_reference: 'merchant-test-1'
  };
  state.sqlite.prepare(
    'UPDATE catalog_store_settings SET payment_status=?,payment_mode=?,config_json=? WHERE id=1'
  ).run(payment ? 'sandbox' : 'missing', payment ? 'sandbox' : 'disabled', JSON.stringify(config));
  const catalog = seedArtwork(state.sqlite, stock, complianceDecision);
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
    ...SENSITIVE_ENV,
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

test('settings use UI shapes, preserve read-only payment state, and reject stale saves atomically', async () => {
  const {sqlite, DB} = d1();
  const saved = await saveSettings(DB, {
    ...settingsPayload(),
    settings: {...settingsPayload().settings, payment_status: 'live', payment_mode: 'live'}
  }, 'owner', SENSITIVE_ENV);
  assert.equal(saved.version, 1);
  assert.equal(saved.tax_status, 'verified');
  assert.equal(saved.settings.tax_status, 'configured');
  assert.equal(saved.payment_status, 'missing');
  assert.equal(saved.payment_mode, 'disabled');
  assert.equal(saved.packing_profiles[0].length, 12);
  assert.equal(saved.packing_profiles[0].width, 10.5);
  assert.equal(sqlite.prepare('SELECT length_value,width_value FROM catalog_packing_profiles').get().length_value, 12000);
  assert.equal(sqlite.prepare('SELECT width_value FROM catalog_packing_profiles').get().width_value, 10500);
  const rawOrigin = sqlite.prepare('SELECT shipping_origin_json FROM catalog_store_settings WHERE id=1').get().shipping_origin_json;
  const rawCommand = sqlite.prepare('SELECT shipping_origin_json,config_json FROM catalog_settings_commands ORDER BY created_at,id LIMIT 1').get();
  assert.equal(JSON.parse(rawOrigin).alg, 'A256GCM');
  assert.equal(rawCommand.shipping_origin_json, null);
  assert.equal(rawCommand.config_json, '{}');
  assert.doesNotMatch(rawOrigin, /Studio Way|New York|10001/);

  const stale = settingsPayload(0, {shipping_origin: {...settingsPayload().settings.shipping_origin, line1: 'Changed'}});
  stale.packing_profiles.push({id: 'packing-profile-stale', label: 'Stale', length: 1, width: 1, height: 1, weight: 1, units: 'in_lb'});
  await assert.rejects(() => saveSettings(DB, stale, 'stale-owner', SENSITIVE_ENV), (error) => error.status === 409);
  const after = await getSettings(DB, SENSITIVE_ENV);
  assert.equal(after.version, 1);
  assert.equal(after.shipping_origin.line1, '1 Studio Way');
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_packing_profiles WHERE id='packing-profile-stale'").get().n, 0);
  assert.equal(sqlite.prepare("SELECT enabled FROM catalog_packing_profiles WHERE id='packing-profile-0001'").get().enabled, 1);

  const editedProfile = {...after.packing_profiles[0], length: 15, weight: 4, units: 'cm_kg'};
  const roundTripped = await saveSettings(DB, {
    expected_version: 1,
    settings: after.settings,
    packing_profiles: [editedProfile]
  }, 'owner', SENSITIVE_ENV);
  assert.equal(roundTripped.version, 2);
  assert.equal(roundTripped.packing_profiles[0].length, 15);
  assert.equal(roundTripped.packing_profiles[0].weight, 4);
  assert.equal(roundTripped.packing_profiles[0].units, 'cm_kg');
  assert.deepEqual(
    {...sqlite.prepare('SELECT length_value,weight_value,dimension_unit,weight_unit FROM catalog_packing_profiles').get()},
    {length_value: 15000, weight_value: 4000, dimension_unit: 'cm', weight_unit: 'kg'}
  );
});

test('sensitive settings fail before persistence without a valid secret and reject legacy plaintext rows', async () => {
  const {sqlite, DB} = d1();
  await assert.rejects(
    () => saveSettings(DB, settingsPayload(), 'owner', {}),
    (error) => error.status === 503 && error.details?.code === 'SENSITIVE_DATA_UNAVAILABLE'
  );
  assert.deepEqual(
    {...sqlite.prepare('SELECT version,shipping_origin_json FROM catalog_store_settings WHERE id=1').get()},
    {version: 0, shipping_origin_json: null}
  );

  for (const config of [
    {contractorEin: '12-3456789'},
    {customer_ssn: '000-00-0000'},
    {payoutDetails: 'forbidden'},
    {contractor: {bankAccount: 'forbidden'}},
    {contractorIban: 'forbidden'},
    {customerDateOfBirth: '2000-01-01'}
  ]) {
    await assert.rejects(
      () => saveSettings(DB, settingsPayload(0, {config}), 'owner', SENSITIVE_ENV),
      (error) => error.status === 400 && /unsupported configuration field/i.test(error.message)
    );
  }
  for (const tax_registration_reference of [
    '12-3456789', '123456789', '000-00-0000', 'EIN:12-3456789', 'taxref-123456789', 'SSN:000-00-0000'
  ]) {
    await assert.rejects(
      () => saveSettings(DB, settingsPayload(0, {config: {tax_registration_reference}}), 'owner', SENSITIVE_ENV),
      (error) => error.status === 400 && /opaque internal reference/i.test(error.message)
    );
  }
  assert.equal(sqlite.prepare('SELECT version FROM catalog_store_settings WHERE id=1').get().version, 0);

  const invalidStored = d1();
  invalidStored.sqlite.prepare('UPDATE catalog_store_settings SET config_json=? WHERE id=1')
    .run(JSON.stringify({contractorIban: 'legacy-plaintext'}));
  await assert.rejects(
    () => getSettings(invalidStored.DB, SENSITIVE_ENV),
    (error) => error.status === 503 && error.message === 'Stored configuration is unavailable'
  );

  sqlite.prepare('UPDATE catalog_store_settings SET shipping_origin_json=? WHERE id=1')
    .run(JSON.stringify(settingsPayload().settings.shipping_origin));
  await assert.rejects(
    () => getSettings(DB, SENSITIVE_ENV),
    (error) => error.status === 503 && error.details?.code === 'SENSITIVE_DATA_UNAVAILABLE'
  );
});

test('an incomplete provider-neutral quote persists null unresolved totals and clear setup gaps', async () => {
  const state = await fixture();
  const quote = await createQuote(state.DB, quoteRequest(), SENSITIVE_ENV, {now: 1_795_176_000});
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
  const storedAddress = JSON.parse(persisted.address_json);
  assert.equal(storedAddress.alg, 'A256GCM');
  assert.equal(storedAddress.kid, 'test-primary');
  assert.doesNotMatch(persisted.address_json, /Buyer|Buyer Street|10002/);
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
  const originalBatch=state.DB.batch.bind(state.DB);
  let injected=false;
  state.DB.batch=async (statements) => {
    const result=await originalBatch(statements);
    if(!injected){
      injected=true;
      addComplianceAssessment(state.sqlite,{decision:'block'});
      throw new Error('UNIQUE constraint failed: simulated concurrent idempotency insert');
    }
    return result;
  };
  await assert.rejects(
    () => createQuote(state.DB,quoteRequest('configuration-base-0001',{idempotency_key:'quote-race-recheck-0001'}),environment,{now:1_795_176_000}),
    (error) => error.status===409 && error.details?.code==='COMPLIANCE_CHANGED'
  );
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
  const addressVariant = await createQuote(state.DB, {
    ...request,
    idempotency_key: 'quote-key-0002',
    delivery_address: address('10003')
  }, environment, {now: 1_795_176_010});
  assert.notEqual(addressVariant.quote_id, quote.quote_id);
  const requestHashes = state.sqlite.prepare(
    "SELECT request_hash FROM catalog_idempotency_records WHERE scope='quote' ORDER BY idempotency_key"
  ).all().map((row) => row.request_hash);
  assert.equal(requestHashes.length, 2);
  assert.equal(requestHashes[0], requestHashes[1]);
  assert.match(requestHashes[0], /^[a-f0-9]{64}$/);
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
  const protectedDelivery = state.sqlite.prepare('SELECT delivery_json FROM catalog_orders').get().delivery_json;
  assert.equal(JSON.parse(protectedDelivery).checkout_url.alg, 'A256GCM');
  assert.doesNotMatch(protectedDelivery, /checkout\.example\.test/);

  const otherQuote = await readyQuote(state, environment, {idempotency_key: 'quote-key-other'});
  await assert.rejects(() => beginCheckout(state.DB, {
    quote_id: otherQuote.quote_id,
    idempotency_key: 'checkout-key-0001'
  }, environment), (error) => error.status === 409);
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

  const duplicate = await handlePaymentWebhook(state.DB, webhookRequest('paid-1-retry'), environment, {now: 1_795_176_210});
  assert.deepEqual(duplicate, {accepted: true, duplicate: true});
  assert.deepEqual({...state.sqlite.prepare('SELECT physical_stock,reserved_stock FROM catalog_inventory').get()}, {physical_stock: 0, reserved_stock: 0});

  const rawDelivery = state.sqlite.prepare('SELECT delivery_json FROM catalog_orders WHERE id=?').get(checkout.order_id).delivery_json;
  assert.equal(JSON.parse(rawDelivery).address.alg, 'A256GCM');
  assert.doesNotMatch(rawDelivery, /Buyer|Buyer Street|10002/);
  const listed = await listOrders(state.DB, {page: 1, status: 'paid'}, environment);
  assert.equal(listed.pagination.total_pages, 1);
  assert.equal(listed.items[0].total_cents, checkout.amount_cents);
  assert.equal(listed.items[0].lines[0].title, 'Blue Heron');
  assert.equal(listed.items[0].lines[0].configuration_label, 'Unframed');
  assert.deepEqual(listed.items[0].delivery.address, address());
  const tracked = await updateTracking(state.DB, checkout.order_id, {tracking: 'TRACK-0001'}, 'owner', environment);
  assert.equal(tracked.tracking, 'TRACK-0001');
  assert.equal(tracked.fulfillment_status, 'unfulfilled');
  const rawTracking = state.sqlite.prepare('SELECT tracking_reference FROM catalog_orders WHERE id=?').get(checkout.order_id).tracking_reference;
  assert.equal(JSON.parse(rawTracking).alg, 'A256GCM');
  assert.doesNotMatch(rawTracking, /TRACK-0001/);
  assert.equal((await getOrder(state.DB, checkout.order_id, environment)).tracking, 'TRACK-0001');
  const trackingAudit = state.sqlite.prepare("SELECT details_json FROM catalog_audit_events WHERE action='order_tracking' ORDER BY id DESC LIMIT 1").get().details_json;
  assert.doesNotMatch(trackingAudit, /TRACK-0001/);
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
    const queued=[null,null];
    let collecting=true;
    state.DB.batch=(statements) => {
      if(!collecting)return originalBatch(statements);
      return new Promise((resolve,reject) => {
        const eventId=statements[0]?.values?.[1];
        const eventIndex=String(eventId).includes('race-paid') ? 0 : String(eventId).includes('race-failed') ? 1 : -1;
        if(eventIndex<0 || queued[eventIndex]){
          reject(new Error(`Unexpected queued webhook batch: ${eventId}`));
          return;
        }
        queued[eventIndex]={statements,resolve,reject};
        if(queued.every(Boolean)){
          collecting=false;
          queueMicrotask(async () => {
            for(const index of executionOrder){
              const entry=queued[index];
              try{entry.resolve(await originalBatch(entry.statements));}
              catch(error){entry.reject(error);}
            }
          });
        }
      });
    };
    const [paidResult,failedResult]=await Promise.all([
      handlePaymentWebhook(state.DB,webhookRequest('race-paid'),environment),
      handlePaymentWebhook(state.DB,webhookRequest('race-failed'),environment)
    ]);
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
  ), /COMPLIANCE_CHANGED/);
  assert.throws(() => state.sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,99,?,?,?,?,?,?)`).run(
    checkout.order_id,state.artworkId,state.baseConfiguration,1,10_000,10_000,
    JSON.stringify({revision_id:state.revisionId})
  ), /COMPLIANCE_CHANGED/);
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
  assert.equal((await handlePaymentWebhook(state.DB, webhookRequest('failed-1-retry'), environment)).duplicate, true);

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
