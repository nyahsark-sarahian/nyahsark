import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {
  getNonPublicLegacyArtwork,
  getPublicArtwork,
  listNonPublicLegacyCatalog,
  listPublicCatalog
} from '../src/catalog.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';

const migrations = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql'
].map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const seoMigration = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of migrations) sqlite.exec(migration);
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {sqlite, DB: {
    prepare(sql) { return wrap(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        try { sqlite.exec('ROLLBACK'); } catch {}
        throw error;
      }
    }
  }};
}

async function enableSeo(sqlite, DB) {
  sqlite.exec(seoMigration);
  await reconcileStorefrontSeoBaselines(DB);
}

function seedPublishedMembership(sqlite, {
  suffix,
  stable,
  revisionColumnOfferedForSale,
  revisionSnapshotOfferedForSale,
  membershipOfferedForSale,
  price,
  stock
}) {
  const tail = String(suffix).padStart(12, '0');
  const artworkId = `10000000-0000-5000-8000-${tail}`;
  const revisionId = `10000000-0000-5001-8000-${tail}`;
  const assetId = `10000000-0000-5002-8000-${tail}`;
  const packingId = `packing-${tail}`;
  const configurationId = `configuration-${tail}`;
  const snapshot = {
    title: `Revision ${stable}`,
    description: 'Shared revision description',
    category: 'Guard fixture',
    base_price_cents: price,
    width_eighths: 80,
    height_eighths: 96,
    offered_for_sale: revisionSnapshotOfferedForSale,
    requested_store_position: null,
    made_to_order: 'no',
    production_method: 'unknown',
    inventory: {quantity_changed: false, intended_available_quantity: null, captured_version: 0},
    photos: [],
    configurations: [],
    compliance: {
      object_kind: 'ordinary_devotional',
      blessed_or_dedicated: 'no',
      purported_relic: 'no',
      relic_class_claim: null,
      contains_human_material: 'no',
      provenance_known: 'yes',
      ecclesiastical_owner: 'no',
      authenticity_document: 'no',
      spiritual_benefit_priced: 'no',
      seller_attested: true
    }
  };

  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,source,title,description,category,base_price_cents,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,'system',?,?,?,?,?,?,?, ?,?,'test')`).run(
    revisionId,
    artworkId,
    snapshot.title,
    snapshot.description,
    snapshot.category,
    price,
    snapshot.width_eighths,
    snapshot.height_eighths,
    revisionColumnOfferedForSale ? 1 : 0,
    JSON.stringify(snapshot),
    `${stable}-content-hash`
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
    VALUES(?,?,'legacy_public',?,'image/jpeg','ready')`).run(assetId, artworkId, `/${stable}.jpg`);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,'Guard fixture photo')`).run(revisionId, assetId);
  sqlite.prepare(`INSERT INTO catalog_packing_profiles(
      id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit
    ) VALUES(?,'Guard box',12,10,3,'in',16,'oz')`).run(packingId);
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configurationId, artworkId);
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
      revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
    ) VALUES(?,?,'Artwork',1,0,?,0)`).run(revisionId, configurationId, packingId);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,?)').run(artworkId, stock);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,?)').run(
    artworkId,
    Number(sqlite.prepare('SELECT count(*) AS n FROM catalog_store_order').get().n)
  );
  const membershipId = `membership-${tail}`;
  const membershipHash = 'a'.repeat(64);
  const offeredDuringPublication = membershipOfferedForSale
    && revisionColumnOfferedForSale
    && revisionSnapshotOfferedForSale;
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,approval_ref,content_hash
    ) VALUES(?,?,?,?,?,?,?,'DRAFT',?,NULL,?)`).run(
    membershipId,
    artworkId,
    CATHOLIC_STOREFRONT_ID,
    stable,
    `Membership ${stable}`,
    'Membership description',
    'Guard fixture',
    offeredDuringPublication ? 1 : 0,
    membershipHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref
    ) VALUES(?,?,?,'Guard fixture photo',0,1,'media-approved-v1')`).run(`membership-media-${tail}`, membershipId, assetId);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
      id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor
    ) VALUES(?,?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','test')`).run(
    `assessment-${tail}`,
    artworkId,
    revisionId
  );
  const transitions = [
    ['submit', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW', null, null],
    ['approve', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', 'Membership content reviewed', 'reviewed-membership-v1'],
    ['catalog', 'APPROVED', 'CATALOG_APPROVED', 'CATALOG_APPROVE', null, null],
    ['publish', 'CATALOG_APPROVED', 'PUBLISHED', 'PUBLISH', null, null]
  ];
  const command = sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  for (const [step, expectedState, targetState, action, note, approvalRef] of transitions) {
    command.run(
      `${membershipId}-${step}`,
      `${step}${tail}`.padEnd(64, step[0]),
      membershipId,
      CATHOLIC_STOREFRONT_ID,
      1,
      membershipHash,
      expectedState,
      targetState,
      action,
      revisionId,
      `${stable}-content-hash`,
      'test:catalog-reviewer',
      note,
      approvalRef
    );
  }
  // Publication readiness rejects a sale mismatch. Mutating the membership flag
  // afterward simulates a stale/corrupt post-publication row and proves public
  // hydration still cannot elevate a display-only revision into a sale listing.
  if (membershipOfferedForSale !== offeredDuringPublication) {
    assert.throws(
      () => sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=? WHERE id=?')
        .run(membershipOfferedForSale ? 1 : 0, membershipId),
      /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
    );
    sqlite.exec('DROP TRIGGER catalog_membership_bound_content_immutable');
    sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=? WHERE id=?')
      .run(membershipOfferedForSale ? 1 : 0, membershipId);
    sqlite.exec(migrations[7]);
  }
}

test('sale output requires membership, revision column, and revision snapshot to agree', async () => {
  const {sqlite, DB} = database();
  seedPublishedMembership(sqlite, {
    suffix: 601,
    stable: 'column-display-snapshot-sale',
    revisionColumnOfferedForSale: false,
    revisionSnapshotOfferedForSale: true,
    membershipOfferedForSale: true,
    price: 1000,
    stock: 4
  });
  seedPublishedMembership(sqlite, {
    suffix: 602,
    stable: 'column-sale-snapshot-display',
    revisionColumnOfferedForSale: true,
    revisionSnapshotOfferedForSale: false,
    membershipOfferedForSale: true,
    price: 1500,
    stock: 2
  });
  seedPublishedMembership(sqlite, {
    suffix: 603,
    stable: 'revision-and-membership-sale',
    revisionColumnOfferedForSale: true,
    revisionSnapshotOfferedForSale: true,
    membershipOfferedForSale: true,
    price: 2000,
    stock: 3
  });
  await enableSeo(sqlite, DB);

  const listed = await listPublicCatalog(DB);
  for (const stable of ['column-display-snapshot-sale', 'column-sale-snapshot-display']) {
    const displayOnly = listed.items.find((item) => item.id === stable);
    assert.ok(displayOnly);
    assert.equal(displayOnly.offered_for_sale, false);
    assert.equal(displayOnly.sale_ready, false);
    assert.equal(displayOnly.base_price_cents, null);
    assert.equal(displayOnly.available_quantity, null);
    assert.equal(displayOnly.sold_out, false);
    assert.equal(displayOnly.configurations.some((configuration) => configuration.merchandise_price_cents != null), false);

    const detail = await getPublicArtwork(DB, stable);
    assert.equal(detail.offered_for_sale, false);
    assert.equal(detail.sale_ready, false);
    assert.equal(detail.base_price_cents, null);
    assert.equal(detail.available_quantity, null);

    const legacyDetail = await getNonPublicLegacyArtwork(DB, stable);
    assert.equal(legacyDetail.offered_for_sale, false);
    assert.equal(legacyDetail.sale_ready, false);
    assert.equal(legacyDetail.base_price_cents, null);
  }

  const saleItem = listed.items.find((item) => item.id === 'revision-and-membership-sale');
  assert.equal(saleItem.offered_for_sale, true);
  assert.equal(saleItem.sale_ready, true);
  assert.equal(saleItem.base_price_cents, 2000);
  assert.equal(typeof saleItem.membership_id, 'string');
  assert.equal(typeof saleItem.artwork_id, 'string');
  assert.equal(typeof saleItem.membership_content_hash, 'string');
  assert.equal(typeof saleItem.artwork_revision_hash, 'string');
  const saleDetail = await getPublicArtwork(DB, 'revision-and-membership-sale');
  assert.equal(saleDetail.sale_ready, true);
  assert.equal(saleDetail.membership_id, saleItem.membership_id);
  for (const stable of ['column-display-snapshot-sale', 'column-sale-snapshot-display']) {
    const displayOnly = listed.items.find((item) => item.id === stable);
    assert.equal(displayOnly.membership_id, undefined);
    assert.equal(displayOnly.artwork_id, undefined);
  }

  assert.deepEqual((await listPublicCatalog(DB, {availability: 'in_stock'})).items.map((item) => item.id), [
    'revision-and-membership-sale'
  ]);
  assert.equal((await listPublicCatalog(DB, {availability: 'sold_out'})).total, 0);
  assert.deepEqual((await listPublicCatalog(DB, {availability: 'display_only'})).items.map((item) => item.id), [
    'column-display-snapshot-sale',
    'column-sale-snapshot-display'
  ]);
  for (const sort of ['price_asc', 'price_desc']) {
    const ids = (await listPublicCatalog(DB, {sort})).items.map((item) => item.id);
    assert.equal(ids[0], 'revision-and-membership-sale');
    assert.deepEqual(new Set(ids.slice(1)), new Set([
      'column-display-snapshot-sale',
      'column-sale-snapshot-display'
    ]));
  }

  const legacyInStock = await listNonPublicLegacyCatalog(DB, {availability: 'in_stock'});
  assert.deepEqual(legacyInStock.items.map((item) => item.id), ['revision-and-membership-sale']);
  const legacyDisplay = await listNonPublicLegacyCatalog(DB, {availability: 'display_only'});
  assert.deepEqual(legacyDisplay.items.map((item) => item.id), [
    'column-display-snapshot-sale',
    'column-sale-snapshot-display'
  ]);
});
