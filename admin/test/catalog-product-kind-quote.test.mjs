import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {createStorefrontQuote, saveSettings} from '../src/commerce.js';
import {assignCatalogMembershipProductKind} from '../src/catalog-product-kind-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const MEMBERSHIP_ID = 'membership-kind-quote-0001';
const MEMBERSHIP_HASH = 'c'.repeat(64);
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

function d1() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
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
    sqlite,
    DB: {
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
    }
  };
}

function seedSaleable(sqlite) {
  const artworkId = 'artwork-kind-quote-0001';
  const revisionId = 'revision-kind-quote-0001';
  const configurationId = 'configuration-kind-quote-0001';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, 'art-001');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,
    width_eighths,height_eighths,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','Kinded Print','Reproduction','Devotional',5000,80,64,1,?,?,?)`).run(
    revisionId, artworkId, JSON.stringify({
      title: 'Kinded Print', offered_for_sale: true, base_price_cents: 5000, width_eighths: 80, height_eighths: 64
    }), 'd'.repeat(64), 'test'
  );
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configurationId, artworkId);
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
    revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
  ) VALUES(?,?,?,1,0,'packing-kind-0001',0)`).run(revisionId, configurationId, 'Standard print');
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,5)').run(artworkId);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,0)').run(artworkId);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor
  ) VALUES('assessment-kind-0001',?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','test')`
  ).run(artworkId, revisionId);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
  ) VALUES(?,?,?,?,'Kinded Print','Reproduction','Devotional','PUBLISHED',1,'en','ltr','legacy-catholic-baseline-v1',1,?)`
  ).run(MEMBERSHIP_ID, artworkId, CATHOLIC_STOREFRONT_ID, 'kinded-print', MEMBERSHIP_HASH);
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    artworkId, JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: MEMBERSHIP_HASH})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,?)`).run(
    MEMBERSHIP_ID, CATHOLIC_STOREFRONT_ID, revisionId, 'd'.repeat(64), MEMBERSHIP_HASH, 1_795_176_000
  );
  return {configurationId};
}

function providers() {
  return {
    PAYMENT_PROVIDER_NAME: 'testpay',
    SHIPPING_PROVIDER: {
      async fetch() {
        return Response.json({currency: 'USD', shipping_cents: 800, service_reference: 'ship-rate-1'});
      }
    },
    TAX_PROVIDER: {
      async fetch(request) {
        const body = await request.json();
        return Response.json({
          currency: 'USD', tax_cents: 464, taxable_basis_cents: body.taxable_basis_cents,
          breakdown: {
            jurisdiction: 'Albany', jurisdiction_code: 'US-NY',
            rates: [{name: 'combined', rate_basis_points: 800}],
            source_reference: 'tax-source-1', calculated_at: '2026-12-04T12:00:00Z'
          }
        });
      }
    },
    PAYMENT_PROVIDER: {
      async fetch() {
        return Response.json({ok: true});
      }
    }
  };
}

test('kind-tagged Catholic memberships remain quotable for reproduction, statue, rosary, and jewelry kinds', async () => {
  const state = d1();
  resetSchemaReadinessForTest();
  await ensureSchema(state.DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  await saveSettings(state.DB, {
    expected_version: 0,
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
      tax_status: 'configured'
    },
    packing_profiles: [{
      id: 'packing-kind-0001', label: 'Box',
      length: 12, width: 10, height: 3, weight: 1, units: 'in_lb'
    }]
  }, 'test');
  state.sqlite.prepare(
    `UPDATE catalog_store_settings SET payment_status=?,payment_mode=?,config_json=? WHERE id=1`
  ).run('sandbox', 'sandbox', JSON.stringify({
    packing_strategy: 'separate_packages',
    tax_registration_reference: 'ny-registration-1',
    payment_merchant_reference: 'merchant-test-1'
  }));
  const seeded = seedSaleable(state.sqlite);
  const env = providers();
  const kinds = ['REPRODUCTION_PRINT', 'STATUE_DEVOTIONAL', 'ROSARY', 'JEWELRY'];
  for (const [index, kindCode] of kinds.entries()) {
    const assigned = await assignCatalogMembershipProductKind(state.DB, {
      requestId: `catkind-quote-000${index + 1}`,
      membershipId: MEMBERSHIP_ID,
      kindCode
    }, OWNER);
    assert.equal(assigned.kind_code, kindCode);
    const quote = await createStorefrontQuote(state.DB, 'CATHOLIC_CHRISTIAN', {
      items: [{artwork_id: 'art-001', configuration_id: seeded.configurationId, quantity: 1}],
      idempotency_key: `kind-quote-key-000${index + 1}`,
      delivery_address: {
        recipient: 'Pat Buyer', line1: '1 Main St', city: 'Albany', region: 'NY',
        postal_code: '12207', country_code: 'US'
      },
      shipping_service_id: 'ground'
    }, env, {now: 1_900_200_000 + index});
    assert.ok(quote.quote_id);
    assert.equal(quote.currency, 'USD');
  }
});
