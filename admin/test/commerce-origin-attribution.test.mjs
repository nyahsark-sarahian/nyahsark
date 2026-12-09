import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {beginCheckout, handlePaymentWebhook} from '../src/commerce.js';
import {assertCommerceOriginDataReady, reconcileCommerceOrigins} from '../src/commerce-origin-backfill.js';

const BASE_MIGRATIONS = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql'
].map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const ORIGIN_MIGRATION = readFileSync(new URL('../migrations/0014_storefront_commerce_attribution.sql', import.meta.url), 'utf8');
const CATHOLIC = '00000000-0000-5100-8000-000000000001';
const HEBREW = '00000000-0000-5100-8000-000000000002';

function database({origin = false} = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys=ON');
  for (const migration of BASE_MIGRATIONS) sqlite.exec(migration);
  if (origin) sqlite.exec(ORIGIN_MIGRATION);
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  const DB = {
    prepare(sql) { return wrap(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const output = [];
        for (const statement of statements) output.push(await statement.run());
        sqlite.exec('COMMIT');
        return output;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
  return {sqlite, DB};
}

function countedDatabase(database) {
  const stats = {calls: 0, max_rows: 0};
  const wrap = (statement) => ({
    raw: statement,
    bind(...values) { return wrap(statement.bind(...values)); },
    async run() {
      stats.calls += 1;
      return statement.run();
    },
    async first() {
      stats.calls += 1;
      return statement.first();
    },
    async all() {
      stats.calls += 1;
      const result = await statement.all();
      stats.max_rows = Math.max(stats.max_rows, result?.results?.length || 0);
      return result;
    }
  });
  return {
    stats,
    DB: {
      ...database,
      prepare(sql) { return wrap(database.prepare(sql)); },
      batch(statements) {
        stats.calls += 1;
        return database.batch(statements.map((statement) => statement.raw));
      }
    }
  };
}

function seedListing(sqlite, index, {storefrontId = CATHOLIC, bind = storefrontId === CATHOLIC} = {}) {
  const suffix = String(index).padStart(4, '0');
  const artwork = `origin-artwork-${suffix}`;
  const revision = `origin-revision-${suffix}`;
  const configuration = `origin-configuration-${suffix}`;
  const membership = `origin-membership-${suffix}`;
  const revisionHash = String(index).repeat(64).slice(0, 64);
  const membershipHash = String(index + 1).repeat(64).slice(0, 64);
  const stable = `art-${String(index).padStart(3, '0')}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin',?,'Origin fixture',1000,80,64,1,?,?, 'test')`).run(
    revision,
    artwork,
    `Origin ${index}`,
    JSON.stringify({title: `Origin ${index}`, offered_for_sale: true, base_price_cents: 1000, width_eighths: 80, height_eighths: 64}),
    revisionHash
  );
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,10)').run(artwork);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor
  ) VALUES(?,?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','test')`).run(
    `origin-assessment-${suffix}`, artwork, revision
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,?,'Origin fixture','Art','PUBLISHED',1,'en','ltr',?,1,?)`).run(
    membership,
    artwork,
    storefrontId,
    `origin-${index}`,
    `Origin ${index}`,
    storefrontId === CATHOLIC ? 'legacy-catholic-baseline-v1' : 'hebrew-origin-approval',
    membershipHash
  );
  if (bind) {
    sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
      VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
      artwork,
      JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: membershipHash})
    );
    sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,1,?,NULL,1)`).run(
      membership, storefrontId, revision, revisionHash, membershipHash
    );
  }
  return {artwork, revision, configuration, membership, revisionHash, membershipHash, storefrontId};
}

function snapshot(listing, overrides = {}) {
  return JSON.stringify({
    membership_id: listing.membership,
    membership_content_version: 1,
    membership_content_hash: listing.membershipHash,
    revision_id: listing.revision,
    content_hash: listing.revisionHash,
    configuration_id: listing.configuration,
    ...overrides
  });
}

function insertQuoteHeader(sqlite, id, {contextStore = null, status = 'ready'} = {}) {
  if (contextStore) {
    sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES(?,'quote',?,?)")
      .run(`context-${id}`, id, contextStore);
  }
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES(?,?,'USD',1000,100,0,80,1180,?,0,9999999999)`).run(id, status, `version-${id}`);
}

function insertQuoteLine(sqlite, quoteId, lineNumber, listing, snapshotJson = snapshot(listing)) {
  sqlite.prepare(`INSERT INTO catalog_quote_lines(
    quote_id,line_number,artwork_id,revision_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,?,1,1000,1000,?)`).run(
    quoteId, lineNumber, listing.artwork, listing.revision, listing.configuration, snapshotJson
  );
  return snapshotJson;
}

function insertQuoteOrigin(sqlite, quoteId, lineNumber, listing) {
  sqlite.prepare(`INSERT INTO commerce_quote_line_origins(
    quote_id,line_number,membership_id,membership_content_version,membership_content_hash,
    artwork_revision_id,artwork_revision_hash
  ) VALUES(?,?,?,1,?,?,?)`).run(
    quoteId, lineNumber, listing.membership, listing.membershipHash, listing.revision, listing.revisionHash
  );
}

function sealQuote(sqlite, quoteId, lineCount = 1, sourceKind = 'RUNTIME_EXACT') {
  sqlite.prepare(`INSERT INTO commerce_resource_origin_seals(
    resource_type,resource_id,binding_id,source_kind,line_count,evidence_hash
  ) VALUES('quote',?,?,?,?,?)`).run(
    quoteId, `context-${quoteId}`, sourceKind, lineCount, 'a'.repeat(64)
  );
}

function insertOrderHeader(sqlite, id, quoteId, {contextStore = null, idempotencyKey = `idem-${id}`} = {}) {
  if (contextStore) {
    sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES(?,'order',?,?)")
      .run(`context-${id}`, id, contextStore);
  }
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES(?,?,?,?, 'pending','unfulfilled','USD',1000,100,0,80,1180,?)`).run(
    id,
    `NYA-${id}`,
    quoteId,
    idempotencyKey,
    JSON.stringify({payment: {provider: 'testpay', mode: 'sandbox', merchant_reference: 'merchant-test'}})
  );
}

function insertOrderLine(sqlite, orderId, quoteId, lineNumber = 0) {
  const line = sqlite.prepare('SELECT * FROM catalog_quote_lines WHERE quote_id=? AND line_number=?').get(quoteId, lineNumber);
  sqlite.prepare(`INSERT INTO catalog_order_lines(
    order_id,line_number,artwork_id,configuration_id,quantity,unit_price_cents,line_total_cents,snapshot_json
  ) VALUES(?,?,?,?,?,?,?,?)`).run(
    orderId, lineNumber, line.artwork_id, line.configuration_id, line.quantity,
    line.unit_price_cents, line.line_total_cents, line.snapshot_json
  );
}

function insertOrderOrigin(sqlite, orderId, quoteId, lineNumber = 0) {
  sqlite.prepare(`INSERT INTO commerce_order_line_origins(
    order_id,line_number,quote_id,quote_line_number
  ) VALUES(?,?,?,?)`).run(orderId, lineNumber, quoteId, lineNumber);
}

function sealOrder(sqlite, orderId, lineCount = 1, sourceKind = 'RUNTIME_EXACT') {
  sqlite.prepare(`INSERT INTO commerce_resource_origin_seals(
    resource_type,resource_id,binding_id,source_kind,line_count,evidence_hash
  ) VALUES('order',?,?,?,?,?)`).run(
    orderId, `context-${orderId}`, sourceKind, lineCount, 'b'.repeat(64)
  );
}

function insertLegacyQuote(sqlite, id, listing, {snapshotJson = snapshot(listing)} = {}) {
  insertQuoteHeader(sqlite, id);
  insertQuoteLine(sqlite, id, 0, listing, snapshotJson);
  return snapshotJson;
}

function insertLegacyOrder(sqlite, id, quoteId, options = {}) {
  insertOrderHeader(sqlite, id, quoteId, options);
  insertOrderLine(sqlite, id, quoteId);
}

test('0014 reapplies, repairs guards, and enforces immutable current Catholic origin', () => {
  const {sqlite} = database({origin: true});
  const listing = seedListing(sqlite, 1);
  insertQuoteHeader(sqlite, 'fresh-quote-0001', {contextStore: CATHOLIC});
  const bytes = insertQuoteLine(sqlite, 'fresh-quote-0001', 0, listing);
  insertQuoteOrigin(sqlite, 'fresh-quote-0001', 0, listing);
  sealQuote(sqlite, 'fresh-quote-0001');
  assert.equal(sqlite.prepare('SELECT snapshot_json FROM catalog_quote_lines').get().snapshot_json, bytes);
  assert.throws(() => insertQuoteLine(sqlite, 'fresh-quote-0001', 1, listing), /QUOTE_ORIGIN_SEALED/);
  assert.throws(() => sqlite.prepare('UPDATE commerce_context_bindings SET created_at=created_at+1').run(), /STOREFRONT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE commerce_quote_line_origins SET created_at=created_at+1').run(), /QUOTE_LINE_ORIGIN_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM commerce_quote_line_origins').run(), /QUOTE_LINE_ORIGIN_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_quote_line_origins(
    quote_id,line_number,membership_id,membership_content_version,membership_content_hash,
    artwork_revision_id,artwork_revision_hash
  ) VALUES('fresh-quote-0001',0,?,1,?,?,?)`).run(
    listing.membership, listing.membershipHash, listing.revision, listing.revisionHash
  ), /QUOTE_LINE_ORIGIN_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('UPDATE commerce_resource_origin_seals SET evidence_hash=?').run('c'.repeat(64)), /COMMERCE_ORIGIN_SEAL_IMMUTABLE/);

  insertQuoteHeader(sqlite, 'empty-quote-00002', {contextStore: CATHOLIC});
  assert.throws(() => sealQuote(sqlite, 'empty-quote-00002'), /QUOTE_ORIGIN_INCOMPLETE/);
  insertQuoteHeader(sqlite, 'gap-quote-0000002', {contextStore: CATHOLIC});
  insertQuoteLine(sqlite, 'gap-quote-0000002', 7, listing);
  insertQuoteOrigin(sqlite, 'gap-quote-0000002', 7, listing);
  assert.throws(() => sealQuote(sqlite, 'gap-quote-0000002'), /QUOTE_ORIGIN_INCOMPLETE/);

  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-corrupt-quote-0001','quote','corrupt-quote-0001',?)").run(CATHOLIC);
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES('corrupt-quote-0001','ready','USD',1,100,0,80,181,'corrupt-version',0,9999999999)`).run();
  insertQuoteLine(sqlite, 'corrupt-quote-0001', 0, listing);
  insertQuoteOrigin(sqlite, 'corrupt-quote-0001', 0, listing);
  assert.throws(() => sealQuote(sqlite, 'corrupt-quote-0001'), /QUOTE_ORIGIN_INCOMPLETE/);

  insertQuoteHeader(sqlite, 'stale-quote-00002', {contextStore: CATHOLIC});
  sqlite.exec('DROP TRIGGER catalog_membership_state_transition_guard');
  sqlite.prepare("UPDATE catalog_memberships SET publication_state='UNPUBLISHED' WHERE id=?").run(listing.membership);
  assert.throws(() => insertQuoteLine(sqlite, 'stale-quote-00002', 0, listing), /QUOTE_LINE_ORIGIN_INVALID/);
  sqlite.prepare("UPDATE catalog_memberships SET publication_state='PUBLISHED' WHERE id=?").run(listing.membership);

  sqlite.exec('DROP TRIGGER commerce_order_line_origin_context');
  sqlite.exec(ORIGIN_MIGRATION);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_order_line_origin_context'").get().n, 1);
  sqlite.exec(ORIGIN_MIGRATION);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='commerce_origin_schema_v1'").get().n, 1);
});

test('unsealed orders cannot reserve, start payment, replay checkout, or accept a webhook', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-quote-unsealed-0001', listing);
  insertLegacyOrder(sqlite, 'legacy-order-unsealed-0001', 'legacy-quote-unsealed-0001', {
    idempotencyKey: 'legacy-checkout-unsealed-0001'
  });
  sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('legacy-attempt-unsealed-0001','legacy-order-unsealed-0001','testpay','sandbox','creating','legacy-payment-unsealed-0001')`).run();
  sqlite.prepare("UPDATE catalog_payment_attempts SET provider_session_id='legacy-session-unsealed-0001',status='ready' WHERE id='legacy-attempt-unsealed-0001'").run();
  sqlite.prepare("UPDATE catalog_orders SET provider_reference='legacy-session-unsealed-0001',delivery_json=json_set(delivery_json,'$.checkout_url','https://checkout.example.test/legacy-session-unsealed-0001') WHERE id='legacy-order-unsealed-0001'").run();
  sqlite.exec('DROP TRIGGER catalog_membership_state_transition_guard');
  sqlite.prepare("UPDATE catalog_memberships SET publication_state='UNPUBLISHED' WHERE id=?").run(listing.membership);
  sqlite.exec(ORIGIN_MIGRATION);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at
  ) VALUES('reservation-unsealed-0001','legacy-order-unsealed-0001',?,1,'active',9999999999)`).run(listing.artwork), /ORDER_ORIGIN_UNSEALED/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('attempt-unsealed-new-0001','legacy-order-unsealed-0001','testpay','sandbox','creating','payment-unsealed-new-0001')`).run(), /ORDER_ORIGIN_UNSEALED/);
  let replayProviderCalls = 0;
  const replayProvider = {async fetch() { replayProviderCalls += 1; return Response.json({cancelled: true}); }};
  await assert.rejects(() => beginCheckout(DB, {
    quote_id: 'legacy-quote-unsealed-0001',
    idempotency_key: 'legacy-checkout-unsealed-0001'
  }, {PAYMENT_PROVIDER: replayProvider}), (error) => error?.details?.code === 'COMMERCE_ORIGIN_UNSEALED');
  assert.equal(replayProviderCalls, 0);
  assert.equal(sqlite.prepare("SELECT status FROM catalog_payment_attempts WHERE id='legacy-attempt-unsealed-0001'").get().status, 'ready');
  assert.equal(sqlite.prepare("SELECT payment_status FROM catalog_orders WHERE id='legacy-order-unsealed-0001'").get().payment_status, 'pending');

  const provider = {async fetch() {
    return Response.json({
      verified: true, provider: 'testpay', event_id: 'unsealed-event-0001',
      order_id: 'legacy-order-unsealed-0001', event_type: 'payment.completed', status: 'paid',
      amount_cents: 1180, currency: 'USD', merchant_reference: 'merchant-test', mode: 'sandbox'
    });
  }};
  const request = new Request('https://store.test/api/payment/webhook', {method: 'POST', body: '{}'});
  await assert.rejects(
    () => handlePaymentWebhook(DB, request, {PAYMENT_PROVIDER: provider}),
    (error) => error?.details?.code === 'COMMERCE_ORIGIN_UNSEALED'
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_payment_events').get().n, 0);
});

test('a preexisting order with a mismatched monetary header cannot be manually sealed', () => {
  const {sqlite} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-mismatch-quote-01', listing);
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES('legacy-mismatch-order-01','NYA-mismatch','legacy-mismatch-quote-01','legacy-mismatch-key-01',
    'pending','unfulfilled','USD',999,100,0,80,1179,'{}')`).run();
  insertOrderLine(sqlite, 'legacy-mismatch-order-01', 'legacy-mismatch-quote-01');
  sqlite.exec(ORIGIN_MIGRATION);
  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-legacy-mismatch-quote-01','quote','legacy-mismatch-quote-01',?)").run(CATHOLIC);
  insertQuoteOrigin(sqlite, 'legacy-mismatch-quote-01', 0, listing);
  sealQuote(sqlite, 'legacy-mismatch-quote-01');
  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-legacy-mismatch-order-01','order','legacy-mismatch-order-01',?)").run(CATHOLIC);
  insertOrderOrigin(sqlite, 'legacy-mismatch-order-01', 'legacy-mismatch-quote-01');
  assert.throws(() => sealOrder(sqlite, 'legacy-mismatch-order-01'), /ORDER_ORIGIN_INCOMPLETE/);
});

test('exact Catholic legacy quote and order dry-run and backfill are byte-preserving and idempotent', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  const before = insertLegacyQuote(sqlite, 'legacy-quote-exact-00001', listing);
  insertLegacyOrder(sqlite, 'legacy-order-exact-00001', 'legacy-quote-exact-00001');
  sqlite.exec(ORIGIN_MIGRATION);

  const dryRun = await reconcileCommerceOrigins(DB, {dryRun: true});
  assert.equal(dryRun.quotes.would_seal, 1);
  assert.equal(dryRun.orders.would_seal, 1);
  assert.equal(dryRun.orders.would_quarantine, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_context_bindings').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_resource_origin_seals').get().n, 0);

  const report = await reconcileCommerceOrigins(DB);
  assert.equal(report.quotes.sealed, 1);
  assert.equal(report.orders.sealed, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_resource_origin_seals WHERE source_kind='VERIFIED_LEGACY'").get().n, 2);
  assert.equal(sqlite.prepare('SELECT snapshot_json FROM catalog_quote_lines').get().snapshot_json, before);
  assert.equal(sqlite.prepare('SELECT snapshot_json FROM catalog_order_lines').get().snapshot_json, before);
  assert.equal(await assertCommerceOriginDataReady(DB), true);
  const rerun = await reconcileCommerceOrigins(DB);
  assert.equal(rerun.processed, 0);
  assert.equal(rerun.quotes.skipped, 0);
  assert.equal(rerun.orders.skipped, 0);
  assert.equal(rerun.quotes.sealed, 0);
  assert.equal(rerun.orders.sealed, 0);
});

test('dry-run carries would-seal parents through reservation, attempt, and matching event without writes', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-dry-quote-000001', listing);
  insertLegacyOrder(sqlite, 'legacy-dry-order-000001', 'legacy-dry-quote-000001');
  sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at
  ) VALUES('legacy-dry-reserve-0001','legacy-dry-order-000001',?,1,'active',9999999999)`).run(listing.artwork);
  sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('legacy-dry-attempt-0001','legacy-dry-order-000001','testpay','sandbox','creating','legacy-dry-payment-0001')`).run();
  sqlite.prepare(`INSERT INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
  ) VALUES('testpay','legacy-dry-event-0001','legacy-dry-order-000001','payment.pending',1,?,1)`).run('e'.repeat(64));
  sqlite.exec(ORIGIN_MIGRATION);
  const dryRun = await reconcileCommerceOrigins(DB, {dryRun: true});
  assert.equal(dryRun.quotes.would_seal, 1);
  assert.equal(dryRun.orders.would_seal, 1);
  assert.equal(dryRun.dependents.would_quarantine, 0);
  assert.equal(dryRun.dependents.skipped, 3);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_resource_origin_seals').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_origin_backfill_exceptions').get().n, 0);
  await reconcileCommerceOrigins(DB);
  assert.equal(await assertCommerceOriginDataReady(DB), true);
  const paymentEventBefore = sqlite.prepare("SELECT * FROM catalog_payment_events WHERE provider='testpay' AND provider_event_id='legacy-dry-event-0001'").get();
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at,received_at
  ) VALUES(?,?,?,?,?,?,?,?)`).run(
    paymentEventBefore.provider,
    paymentEventBefore.provider_event_id,
    paymentEventBefore.order_id,
    paymentEventBefore.event_type,
    paymentEventBefore.verified,
    paymentEventBefore.payload_hash,
    paymentEventBefore.occurred_at,
    paymentEventBefore.received_at
  ), /PAYMENT_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
  ) VALUES('testpay','legacy-dry-event-0001','legacy-dry-order-000001','rewritten',1,?,2)`).run('0'.repeat(64)), /PAYMENT_EVENT_IMMUTABLE/);
  assert.deepEqual(
    {...sqlite.prepare("SELECT * FROM catalog_payment_events WHERE provider='testpay' AND provider_event_id='legacy-dry-event-0001'").get()},
    {...paymentEventBefore}
  );
});

test('incomplete legacy null totals never coerce to a zero-valued order header', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES('legacy-null-quote-00001','incomplete','USD',1000,NULL,NULL,NULL,NULL,'null-version',0,9999999999)`).run();
  insertQuoteLine(sqlite, 'legacy-null-quote-00001', 0, listing);
  sqlite.prepare(`INSERT INTO catalog_orders(
    id,order_number,quote_id,idempotency_key,payment_status,fulfillment_status,currency,
    merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,delivery_json
  ) VALUES('legacy-zero-order-00001','NYA-legacy-zero','legacy-null-quote-00001','legacy-zero-idempotency',
    'pending','unfulfilled','USD',1000,0,0,0,1000,'{}')`).run();
  insertOrderLine(sqlite, 'legacy-zero-order-00001', 'legacy-null-quote-00001');
  sqlite.exec(ORIGIN_MIGRATION);
  const report = await reconcileCommerceOrigins(DB);
  assert.equal(report.quotes.sealed, 1);
  assert.equal(report.orders.quarantined, 1);
  assert.equal(sqlite.prepare("SELECT reason_code FROM commerce_origin_backfill_exceptions WHERE resource_type='order'").get().reason_code, 'QUOTE_ORDER_MISMATCH');
  assert.equal(await assertCommerceOriginDataReady(DB), true);
});

test('a concurrent reconciliation winner is accepted only through its exact valid seal', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-race-quote-000001', listing);
  sqlite.exec(ORIGIN_MIGRATION);
  let raced = false;
  const raceDB = {
    ...DB,
    async batch(statements) {
      if (!raced) {
        raced = true;
        await DB.batch(statements);
        throw Error('STOREFRONT_CONTEXT_IMMUTABLE');
      }
      return DB.batch(statements);
    }
  };
  const report = await reconcileCommerceOrigins(raceDB);
  assert.equal(report.quotes.skipped, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_resource_origin_seals WHERE resource_type='quote'").get().n, 1);
  assert.equal(await assertCommerceOriginDataReady(DB), true);
});

test('concurrent quarantine accepts only the exact immutable winner and propagates divergent or unrelated failures', async () => {
  const exactState = database();
  const exactListing = seedListing(exactState.sqlite, 1);
  insertLegacyQuote(exactState.sqlite, 'legacy-race-bad-quote-01', exactListing, {
    snapshotJson: JSON.stringify({revision_id: exactListing.revision})
  });
  exactState.sqlite.exec(ORIGIN_MIGRATION);
  let exactRace = false;
  const exactRaceDB = {
    ...exactState.DB,
    async batch(statements) {
      if (!exactRace) {
        exactRace = true;
        await exactState.DB.batch(statements);
        throw Error('COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE');
      }
      return exactState.DB.batch(statements);
    }
  };
  const exactReport = await reconcileCommerceOrigins(exactRaceDB);
  assert.equal(exactReport.quotes.quarantined, 1);
  assert.equal(await assertCommerceOriginDataReady(exactState.DB), true);

  const divergentState = database();
  const divergentListing = seedListing(divergentState.sqlite, 1);
  insertLegacyQuote(divergentState.sqlite, 'legacy-race-diverge-001', divergentListing, {
    snapshotJson: JSON.stringify({revision_id: divergentListing.revision})
  });
  divergentState.sqlite.exec(ORIGIN_MIGRATION);
  let divergentRace = false;
  const divergentRaceDB = {
    ...divergentState.DB,
    async batch(statements) {
      if (!divergentRace) {
        divergentRace = true;
        divergentState.sqlite.prepare(`INSERT INTO commerce_origin_backfill_exceptions(
          id,resource_type,resource_id,reason_code,evidence_hash,details_json
        ) VALUES('divergent-exception-0001','quote','legacy-race-diverge-001','CONFLICTING_CONTEXT',?,'{}')`).run('7'.repeat(64));
        throw Error('COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE');
      }
      return divergentState.DB.batch(statements);
    }
  };
  await assert.rejects(() => reconcileCommerceOrigins(divergentRaceDB), /COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE/);

  const unrelatedState = database();
  const unrelatedListing = seedListing(unrelatedState.sqlite, 1);
  insertLegacyQuote(unrelatedState.sqlite, 'legacy-race-offline-0001', unrelatedListing, {
    snapshotJson: JSON.stringify({revision_id: unrelatedListing.revision})
  });
  unrelatedState.sqlite.exec(ORIGIN_MIGRATION);
  const unrelatedDB = {...unrelatedState.DB, async batch() { throw Error('DATABASE_OFFLINE'); }};
  await assert.rejects(() => reconcileCommerceOrigins(unrelatedDB), /DATABASE_OFFLINE/);
});

test('interruption commits only a complete resource and a rerun finishes cleanly', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-interrupt-quote-01', listing);
  insertLegacyQuote(sqlite, 'legacy-interrupt-quote-02', listing);
  sqlite.exec(ORIGIN_MIGRATION);
  await assert.rejects(
    () => reconcileCommerceOrigins(DB, {interruptAfter: 1}),
    /COMMERCE_ORIGIN_RECONCILIATION_INTERRUPTED/
  );
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_resource_origin_seals WHERE resource_type='quote'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_context_bindings WHERE resource_type='quote'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_quote_line_origins WHERE quote_id='legacy-interrupt-quote-02'").get().n, 0);
  const report = await reconcileCommerceOrigins(DB);
  assert.equal(report.quotes.sealed, 1);
  assert.equal(report.quotes.skipped, 0);
  assert.equal(await assertCommerceOriginDataReady(DB), true);
});

test('ambiguous, mixed-store, Hebrew, dependent, provider-mismatched, and long-id facts quarantine safely', async () => {
  const {sqlite, DB} = database();
  const catholic = seedListing(sqlite, 1);
  const hebrew = seedListing(sqlite, 2, {storefrontId: HEBREW, bind: false});
  insertLegacyQuote(sqlite, 'legacy-malformed-quote-01', catholic, {
    snapshotJson: JSON.stringify({revision_id: catholic.revision})
  });
  insertLegacyOrder(sqlite, 'legacy-malformed-order-01', 'legacy-malformed-quote-01');
  sqlite.prepare(`INSERT INTO catalog_inventory_reservations(
    id,order_id,artwork_id,quantity,state,expires_at
  ) VALUES('legacy-reservation-bad-01','legacy-malformed-order-01',?,1,'active',9999999999)`).run(catholic.artwork);
  sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('legacy-attempt-bad-0001','legacy-malformed-order-01','testpay','sandbox','creating','legacy-payment-bad-0001')`).run();

  sqlite.prepare(`INSERT INTO catalog_quotes(
    id,status,currency,merchandise_cents,shipping_cents,handling_cents,tax_cents,grand_total_cents,
    catalog_version,settings_version,expires_at
  ) VALUES('legacy-mixed-quote-0001','ready','USD',2000,100,0,80,2180,'mixed-version',0,9999999999)`).run();
  insertQuoteLine(sqlite, 'legacy-mixed-quote-0001', 0, catholic);
  insertQuoteLine(sqlite, 'legacy-mixed-quote-0001', 1, hebrew);
  insertLegacyQuote(sqlite, 'legacy-hebrew-quote-001', hebrew);

  insertLegacyQuote(sqlite, 'legacy-valid-quote-events', catholic);
  insertLegacyOrder(sqlite, 'legacy-valid-order-events', 'legacy-valid-quote-events');
  sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('legacy-attempt-events-01','legacy-valid-order-events','testpay','sandbox','creating','legacy-payment-events-01')`).run();
  const longEventId = `event-${'x'.repeat(5000)}`;
  sqlite.prepare(`INSERT INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
  ) VALUES('otherpay',?,'legacy-valid-order-events','payment.completed',1,?,1)`).run(longEventId, 'f'.repeat(64));
  sqlite.exec('DROP TRIGGER catalog_membership_binding_guard');
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,1)`).run(
    hebrew.membership, HEBREW, hebrew.revision, hebrew.revisionHash, hebrew.membershipHash
  );
  sqlite.exec(ORIGIN_MIGRATION);
  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-legacy-hebrew-quote-001','quote','legacy-hebrew-quote-001',?)").run(HEBREW);
  insertQuoteOrigin(sqlite, 'legacy-hebrew-quote-001', 0, hebrew);
  assert.throws(() => sealQuote(sqlite, 'legacy-hebrew-quote-001'), /QUOTE_ORIGIN_INCOMPLETE/);

  const report = await reconcileCommerceOrigins(DB, {maxResources: 20});
  assert.equal(report.quotes.quarantined, 3);
  assert.equal(report.quotes.sealed, 1);
  assert.equal(report.orders.quarantined, 1);
  assert.equal(report.orders.sealed, 1);
  assert.equal(sqlite.prepare("SELECT reason_code FROM commerce_origin_backfill_exceptions WHERE resource_type='quote' AND resource_id='legacy-mixed-quote-0001'").get().reason_code, 'MIXED_STOREFRONTS');
  assert.equal(sqlite.prepare("SELECT reason_code FROM commerce_origin_backfill_exceptions WHERE resource_type='quote' AND resource_id='legacy-hebrew-quote-001'").get().reason_code, 'NON_CATHOLIC_LEGACY_UNAUTHORIZED');
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM commerce_origin_backfill_exceptions WHERE resource_type IN ('reservation','payment_attempt')").get().n, 2);
  const eventException = sqlite.prepare("SELECT resource_id,reason_code,details_json FROM commerce_origin_backfill_exceptions WHERE resource_type='payment_event'").get();
  assert.equal(eventException.reason_code, 'PAYMENT_PROVIDER_MISMATCH');
  assert(eventException.resource_id.length < 160);
  assert.deepEqual(JSON.parse(eventException.details_json), {
    order_id: 'legacy-valid-order-events',
    event_provider: 'otherpay',
    event_payload_hash: 'f'.repeat(64)
  });
  assert.equal(eventException.details_json.includes(longEventId), false);
  assert.equal(await assertCommerceOriginDataReady(DB), true);
});

test('seal/quarantine are exclusive and dangling contexts are durably classified', async () => {
  const {sqlite, DB} = database({origin: true});
  const listing = seedListing(sqlite, 1);
  insertQuoteHeader(sqlite, 'fresh-mutual-quote-0001', {contextStore: CATHOLIC});
  insertQuoteLine(sqlite, 'fresh-mutual-quote-0001', 0, listing);
  insertQuoteOrigin(sqlite, 'fresh-mutual-quote-0001', 0, listing);
  sealQuote(sqlite, 'fresh-mutual-quote-0001');
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES('exception-mutual-0001','quote','fresh-mutual-quote-0001','CONFLICTING_CONTEXT',?,'{}')`).run('d'.repeat(64)), /COMMERCE_ORIGIN_ALREADY_SEALED/);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES('exception-binding-0001','context','context-fresh-mutual-quote-0001','DANGLING_CONTEXT',?,'{}')`).run('e'.repeat(64)), /COMMERCE_ORIGIN_ALREADY_SEALED/);

  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('dangling-context-0001','quote','missing-quote-0000001',?)").run(CATHOLIC);
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /reconciliation is incomplete/);
  const report = await reconcileCommerceOrigins(DB);
  assert.equal(report.contexts.quarantined, 1);
  assert.equal(sqlite.prepare("SELECT reason_code FROM commerce_origin_backfill_exceptions WHERE resource_type='context'").get().reason_code, 'DANGLING_CONTEXT');
  assert.equal(await assertCommerceOriginDataReady(DB), true);
  const contextException = sqlite.prepare("SELECT * FROM commerce_origin_backfill_exceptions WHERE resource_type='context'").get();
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json,created_at
  ) VALUES(?,?,?,?,?,?,?)`).run(
    contextException.id,
    contextException.resource_type,
    contextException.resource_id,
    contextException.reason_code,
    contextException.evidence_hash,
    contextException.details_json,
    contextException.created_at
  ), /COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES(?,?,?,?,?,'{}')`).run(
    'replacement-context-0001',
    contextException.resource_type,
    contextException.resource_id,
    'CONFLICTING_CONTEXT',
    '8'.repeat(64)
  ), /COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES(?,?,?,?,?,'{}')`).run(
    contextException.id,
    'context',
    'different-context-0001',
    'CONFLICTING_CONTEXT',
    '9'.repeat(64)
  ), /COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE/);

  insertQuoteHeader(sqlite, 'missing-quote-0000001');
  insertQuoteLine(sqlite, 'missing-quote-0000001', 0, listing);
  insertQuoteOrigin(sqlite, 'missing-quote-0000001', 0, listing);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_resource_origin_seals(
    resource_type,resource_id,binding_id,source_kind,line_count,evidence_hash
  ) VALUES('quote','missing-quote-0000001','dangling-context-0001','RUNTIME_EXACT',1,?)`).run('f'.repeat(64)), /COMMERCE_ORIGIN_QUARANTINED/);

  sqlite.exec('DROP TRIGGER commerce_origin_exception_seal_exclusion');
  sqlite.prepare(`INSERT INTO commerce_origin_backfill_exceptions(
    id,resource_type,resource_id,reason_code,evidence_hash,details_json
  ) VALUES('exception-mutual-0001','quote','fresh-mutual-quote-0001','CONFLICTING_CONTEXT',?,'{}')`).run('d'.repeat(64));
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /COMMERCE_ORIGIN_DISPOSITION_CONFLICT/);
  sqlite.exec(ORIGIN_MIGRATION);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_origin_exception_seal_exclusion'").get().n, 1);
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /COMMERCE_ORIGIN_DISPOSITION_CONFLICT/);
});

test('steady startup is history-independent and default reconciliation is query and result bounded', async () => {
  async function steadyCalls(historyCount) {
    const state = database();
    const listing = seedListing(state.sqlite, 1);
    for (let index = 0; index < historyCount; index += 1) {
      const suffix = String(index).padStart(4, '0');
      const quoteId = `legacy-scale-quote-${suffix}`;
      insertLegacyQuote(state.sqlite, quoteId, listing);
      insertLegacyOrder(state.sqlite, `legacy-scale-order-${suffix}`, quoteId);
    }
    state.sqlite.exec(ORIGIN_MIGRATION);
    await reconcileCommerceOrigins(state.DB, {maxResources: historyCount * 2 + 1});
    const counted = countedDatabase(state.DB);
    const report = await reconcileCommerceOrigins(counted.DB);
    assert.equal(report.processed, 0);
    return counted.stats;
  }

  const one = await steadyCalls(1);
  const twentyFive = await steadyCalls(25);
  assert.equal(twentyFive.calls, one.calls);
  assert(twentyFive.calls <= 8, `steady origin readiness used ${twentyFive.calls} calls`);
  assert(twentyFive.max_rows <= 1);

  const accepted = database();
  const acceptedListing = seedListing(accepted.sqlite, 1);
  insertLegacyQuote(accepted.sqlite, 'legacy-budget-quote-0001', acceptedListing);
  insertLegacyOrder(accepted.sqlite, 'legacy-budget-order-0001', 'legacy-budget-quote-0001');
  accepted.sqlite.exec(ORIGIN_MIGRATION);
  const acceptedCounted = countedDatabase(accepted.DB);
  const acceptedReport = await reconcileCommerceOrigins(acceptedCounted.DB);
  assert.equal(acceptedReport.quotes.sealed, 1);
  assert.equal(acceptedReport.orders.sealed, 1);
  assert(acceptedCounted.stats.calls <= 46, `accepted origin slice used ${acceptedCounted.stats.calls} calls`);
  assert(acceptedCounted.stats.max_rows <= 1);

  const oversized = database();
  const oversizedListing = seedListing(oversized.sqlite, 1);
  for (let index = 0; index < 6; index += 1) {
    const suffix = String(index).padStart(4, '0');
    const quoteId = `legacy-oversize-quote-${suffix}`;
    insertLegacyQuote(oversized.sqlite, quoteId, oversizedListing);
    insertLegacyOrder(oversized.sqlite, `legacy-oversize-order-${suffix}`, quoteId);
  }
  oversized.sqlite.exec(ORIGIN_MIGRATION);
  const oversizedCounted = countedDatabase(oversized.DB);
  await assert.rejects(() => reconcileCommerceOrigins(oversizedCounted.DB), /COMMERCE_ORIGIN_MIGRATION_REQUIRED/);
  assert(oversizedCounted.stats.calls <= 8, `oversized preflight used ${oversizedCounted.stats.calls} calls`);
  assert(oversizedCounted.stats.max_rows <= 11);
  assert.equal(oversized.sqlite.prepare('SELECT count(*) AS n FROM commerce_resource_origin_seals').get().n, 0);
  assert.equal(oversized.sqlite.prepare('SELECT count(*) AS n FROM commerce_context_bindings').get().n, 0);
  assert.equal(oversized.sqlite.prepare('SELECT count(*) AS n FROM commerce_origin_backfill_exceptions').get().n, 0);
});

test('payment-event quarantines use exact immutable links and exact reason/evidence', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-link-quote-000001', listing);
  insertLegacyOrder(sqlite, 'legacy-link-order-000001', 'legacy-link-quote-000001');
  for (const eventId of ['legacy-link-event-000001', 'legacy-link-event-000002']) {
    sqlite.prepare(`INSERT INTO catalog_payment_events(
      provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
    ) VALUES('otherpay',?,'legacy-link-order-000001','payment.completed',1,?,1)`).run(eventId, 'a'.repeat(64));
  }
  sqlite.prepare(`INSERT INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
  ) VALUES('orphanpay','legacy-link-event-null-01',NULL,'payment.completed',1,?,1)`).run('b'.repeat(64));
  sqlite.exec(ORIGIN_MIGRATION);

  const report = await reconcileCommerceOrigins(DB, {maxResources: 20});
  assert.equal(report.dependents.quarantined, 3);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_payment_event_exception_links').get().n, 3);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n
    FROM commerce_origin_backfill_exceptions WHERE resource_type='payment_event' AND reason_code='PAYMENT_PROVIDER_MISMATCH'`).get().n, 2);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n
    FROM commerce_origin_backfill_exceptions WHERE resource_type='payment_event' AND reason_code='UNBOUND_PARENT'`).get().n, 1);
  assert.equal(await assertCommerceOriginDataReady(DB), true);

  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_payment_events(
    provider,provider_event_id,order_id,event_type,verified,payload_hash,occurred_at
  ) VALUES('otherpay','post-cutover-unsafe-event','legacy-link-order-000001','payment.completed',1,?,1)`).run('c'.repeat(64)), /PAYMENT_ORIGIN_UNSEALED/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_payment_attempts(
    id,order_id,provider,mode,status,idempotency_key
  ) VALUES('attempt-resolve-link-0001','legacy-link-order-000001','otherpay','sandbox','creating','payment-resolve-link-0001')`).run(), /PAYMENT_EVENT_EXCEPTION_IMMUTABLE/);

  const link = sqlite.prepare(`SELECT * FROM commerce_payment_event_exception_links
    WHERE provider='otherpay' AND provider_event_id='legacy-link-event-000001'`).get();
  const linkBytes = JSON.stringify(link);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_payment_event_exception_links(
    provider,provider_event_id,exception_id,created_at
  ) VALUES(?,?,?,?)`).run(link.provider, link.provider_event_id, link.exception_id, link.created_at), /COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_IMMUTABLE/);
  assert.equal(JSON.stringify(sqlite.prepare(`SELECT * FROM commerce_payment_event_exception_links
    WHERE provider=? AND provider_event_id=?`).get(link.provider, link.provider_event_id)), linkBytes);

  sqlite.exec('DROP TRIGGER commerce_origin_exception_immutable_update');
  sqlite.prepare("UPDATE commerce_origin_backfill_exceptions SET reason_code='UNBOUND_PARENT' WHERE id=?").run(link.exception_id);
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /COMMERCE_PAYMENT_EVENT_EXCEPTION_INVALID/);
  sqlite.prepare("UPDATE commerce_origin_backfill_exceptions SET reason_code='PAYMENT_PROVIDER_MISMATCH' WHERE id=?").run(link.exception_id);
  assert.equal(await assertCommerceOriginDataReady(DB), true);

  sqlite.exec('DROP TRIGGER commerce_payment_event_exception_link_immutable_delete');
  sqlite.prepare('DELETE FROM commerce_payment_event_exception_links WHERE exception_id=?').run(link.exception_id);
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /COMMERCE_PAYMENT_EVENT_EXCEPTION_INVALID/);
});

test('fractional legacy quote facts cannot be sealed or pass readiness after an injected seal', async () => {
  const {sqlite, DB} = database();
  const listing = seedListing(sqlite, 1);
  insertLegacyQuote(sqlite, 'legacy-fraction-quote-01', listing);
  insertLegacyQuote(sqlite, 'legacy-unsafe-int-quote-01', listing);
  sqlite.exec('DROP TRIGGER catalog_quote_line_immutable_update');
  sqlite.exec('DROP TRIGGER catalog_quote_immutable_update');
  sqlite.prepare(`UPDATE catalog_quote_lines
    SET unit_price_cents=1.5,line_total_cents=1.5 WHERE quote_id='legacy-fraction-quote-01'`).run();
  sqlite.prepare(`UPDATE catalog_quotes SET merchandise_cents=1.5,shipping_cents=0,handling_cents=0,tax_cents=0,grand_total_cents=1.5
    WHERE id='legacy-fraction-quote-01'`).run();
  sqlite.prepare(`UPDATE catalog_quote_lines
    SET unit_price_cents=9007199254740992,line_total_cents=9007199254740992 WHERE quote_id='legacy-unsafe-int-quote-01'`).run();
  sqlite.prepare(`UPDATE catalog_quotes SET merchandise_cents=9007199254740992,shipping_cents=0,handling_cents=0,tax_cents=0,grand_total_cents=9007199254740992
    WHERE id='legacy-unsafe-int-quote-01'`).run();
  sqlite.exec(ORIGIN_MIGRATION);
  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-legacy-fraction-quote-01','quote','legacy-fraction-quote-01',?)").run(CATHOLIC);
  insertQuoteOrigin(sqlite, 'legacy-fraction-quote-01', 0, listing);
  assert.throws(() => sealQuote(sqlite, 'legacy-fraction-quote-01'), /QUOTE_ORIGIN_INCOMPLETE/);
  sqlite.prepare("INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('context-legacy-unsafe-int-quote-01','quote','legacy-unsafe-int-quote-01',?)").run(CATHOLIC);
  insertQuoteOrigin(sqlite, 'legacy-unsafe-int-quote-01', 0, listing);
  assert.throws(() => sealQuote(sqlite, 'legacy-unsafe-int-quote-01'), /QUOTE_ORIGIN_INCOMPLETE/);
  sqlite.exec('DROP TRIGGER commerce_quote_seal_complete');
  sealQuote(sqlite, 'legacy-fraction-quote-01');
  await assert.rejects(() => assertCommerceOriginDataReady(DB), /COMMERCE_ORIGIN_SEAL_INVALID/);
});

test('dry-run rejects invalid retained seals with and without unresolved work', async () => {
  for (const unresolved of [false, true]) {
    const {sqlite, DB} = database({origin: true});
    const listing = seedListing(sqlite, 1);
    const sealedId = `dry-invalid-sealed-${unresolved ? 'mixed' : 'clean'}`;
    insertQuoteHeader(sqlite, sealedId, {contextStore: CATHOLIC});
    insertQuoteLine(sqlite, sealedId, 0, listing);
    insertQuoteOrigin(sqlite, sealedId, 0, listing);
    sealQuote(sqlite, sealedId);
    sqlite.exec('DROP TRIGGER commerce_quote_line_origin_immutable_delete');
    sqlite.prepare('DELETE FROM commerce_quote_line_origins WHERE quote_id=?').run(sealedId);
    if (unresolved) {
      insertQuoteHeader(sqlite, 'dry-unresolved-quote-0001', {contextStore: CATHOLIC});
      insertQuoteLine(sqlite, 'dry-unresolved-quote-0001', 0, listing);
    }
    await assert.rejects(
      () => reconcileCommerceOrigins(DB, {dryRun: true}),
      /COMMERCE_ORIGIN_SEAL_INVALID/
    );
  }
});
