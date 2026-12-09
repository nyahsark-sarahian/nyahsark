import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {
  approveStorefrontQuoteProof,
  priceStorefrontQuoteProof,
  submitStorefrontQuoteProof
} from '../src/storefront-quote-proof-service.js';
import {
  buildCheckoutContext,
  upsertCheckoutShippingOption,
  upsertCheckoutTaxProfile
} from '../src/storefront-checkout-context-service.js';
import {bindApprovedQuoteProofToCheckout} from '../src/storefront-quote-proof-checkout-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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
        for (const statement of statements) out.push(await statement.run());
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

function seedMembership(sqlite) {
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run('art-bind-0001', 'stable-bind-0001');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','Bind Item','Custom','Devotional',8000,1,?,?,?)`).run(
    'rev-bind-0001', 'art-bind-0001', JSON.stringify({title: 'Bind Item'}), 'e'.repeat(64), 'tester'
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    offered_for_sale,publication_state,content_version,content_hash,locale,direction
  ) VALUES(?,?,?,?,?,?,?,1,'PUBLISHED',1,?,?,?)`).run(
    'membership-bind-0001', 'art-bind-0001', CATHOLIC_STOREFRONT_ID, 'bind-item', 'Bind Item', 'Custom', 'Devotional',
    'f'.repeat(64), 'en', 'ltr'
  );
}

test('Approved unexpired quote proofs bind to open checkout context without payment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  seedMembership(sqlite);

  const submitted = await submitStorefrontQuoteProof(DB, {
    requestId: 'qbind-submit-0001',
    membershipId: 'membership-bind-0001',
    proofKind: 'CUSTOM_ARTWORK',
    configuration: {panel: 'sacred heart'}
  }, OWNER);
  await assert.rejects(() => bindApprovedQuoteProofToCheckout(DB, {
    requestId: 'qbind-early-0001',
    proofId: submitted.proof_id,
    checkoutContextId: 'cctx-missing-00000001'
  }, OWNER), /Only approved unexpired|Checkout context not found/);

  const priced = await priceStorefrontQuoteProof(DB, {
    requestId: 'qbind-price-0001',
    proofId: submitted.proof_id,
    pricedCents: 12500,
    leadTimeDays: 10
  }, OWNER, {now: 1_902_000_000});
  await approveStorefrontQuoteProof(DB, {
    requestId: 'qbind-approve-0001',
    proofId: submitted.proof_id
  }, OWNER, {now: 1_902_000_100});

  const shipping = await upsertCheckoutShippingOption(DB, {
    requestId: 'qbind-ship-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    optionCode: 'ground',
    label: 'Ground',
    amountCents: 500
  }, OWNER);
  const tax = await upsertCheckoutTaxProfile(DB, {
    requestId: 'qbind-tax-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    regionCode: 'US-NJ',
    rateBps: 0
  }, OWNER);
  const context = await buildCheckoutContext(DB, {
    requestId: 'qbind-ctx-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    cartCapabilityDigest: 'c'.repeat(64),
    shippingOptionId: shipping.shipping_option_id,
    taxProfileId: tax.tax_profile_id,
    merchandiseCents: 12500
  }, OWNER);

  const bound = await bindApprovedQuoteProofToCheckout(DB, {
    requestId: 'qbind-bind-0001',
    proofId: submitted.proof_id,
    checkoutContextId: context.checkout_context_id
  }, OWNER, {now: 1_902_000_200});
  assert.equal(bound.status, 'BOUND');
  assert.equal(bound.payment_executed, false);

  await assert.rejects(() => bindApprovedQuoteProofToCheckout(DB, {
    requestId: 'qbind-expired-0001',
    proofId: submitted.proof_id,
    checkoutContextId: context.checkout_context_id
  }, OWNER, {now: priced.expires_at + 1}), /Expired quote proofs cannot bind/);
});
