import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {reconcileBaseline, listPublicCatalog, getPublicArtwork, getManagedMedia, listNonPublicLegacyCatalog, getNonPublicLegacyArtwork} from '../src/catalog.js';
import {LEGACY_BASELINE} from '../src/baseline.js';
import {d1MigrationScript, ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {backfillCatholicPublicationBindings, backfillCatholicStorefront, VERIFIED_STABLE_IDS} from '../src/storefront-backfill.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';
import {
  CATHOLIC_STOREFRONT_ID,
  HEBREW_STOREFRONT_ID,
  assertStorefrontGrant,
  findStorefrontMembership,
  listStorefrontMemberships
} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql','0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql'
];
const migrationSql = Object.fromEntries(migrationNames.map((name) => [name, readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8')]));
const seoMigrationSql = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');

function d1(includeStorefront = true) {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of (includeStorefront ? migrationNames : migrationNames.slice(0, 6))) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys = ON');
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  const DB = {
    prepare(sql) { return wrap(sql); },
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
  return {sqlite, DB};
}

async function enableSeo(sqlite, DB) {
  sqlite.exec(seoMigrationSql);
  await reconcileStorefrontSeoBaselines(DB);
  resetSchemaReadinessForTest();
}

function seedLegacy(sqlite) {
  for (const item of LEGACY_BASELINE) {
    sqlite.prepare('INSERT INTO products(id,title,description,stock,status,sort_order) VALUES(?,?,?,NULL,?,?)')
      .run(item.legacy_product_id, item.title, item.description, 'draft', item.display_order);
    sqlite.prepare('INSERT INTO variants(id,product_id,sku,label,price_cents,sort_order) VALUES(?,?,?,?,NULL,0)')
      .run(item.legacy_variant_id, item.legacy_product_id, item.id, 'Artwork');
  }
}

function insertFixture(sqlite, {artwork, revision, asset, stable, title, source, offered = 0, price = null, extraPhotos = []}) {
  const snapshot = {title, description: 'Fixture', category: 'Decorative art', offered_for_sale: !!offered};
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
    VALUES(?,?,'legacy_public',?,'image/jpeg','ready')`).run(asset, artwork, `/${stable}.jpg`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor)
    VALUES(?,?,1,?,?,?,'Decorative art',?,?,?,'hashhashhashhash','test')`).run(
    revision, artwork, source, title, 'Fixture', price, offered, JSON.stringify(snapshot)
  );
  sqlite.prepare('INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text) VALUES(?,?,0,1,?)').run(revision, asset, 'Fixture photo');
  extraPhotos.forEach((photo, index) => {
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
      VALUES(?,?,'legacy_public',?,'image/jpeg','ready')`).run(photo.asset, artwork, photo.path);
    sqlite.prepare('INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text) VALUES(?,?,?,0,?)').run(revision, photo.asset, index + 1, photo.alt);
  });
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version)
    VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,NULL)').run(artwork);
  const position = Number(sqlite.prepare('SELECT coalesce(max(position)+1,0) AS n FROM catalog_store_order').get().n);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,?)').run(artwork, position);
}

function transitionMembershipToPublished(sqlite, membershipId) {
  const context = sqlite.prepare(`SELECT m.storefront_id,m.content_version,m.content_hash,h.published_revision_id,r.content_hash AS revision_hash
    FROM catalog_memberships m
    JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
    JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
    WHERE m.id=?`).get(membershipId);
  const steps = [
    ['submit', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW', null, null],
    ['approve', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', 'Membership content reviewed', 'reviewed-membership-v1'],
    ['catalog', 'APPROVED', 'CATALOG_APPROVED', 'CATALOG_APPROVE', null, null],
    ['publish', 'CATALOG_APPROVED', 'PUBLISHED', 'PUBLISH', null, null]
  ];
  const command = sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  for (const [suffix, expectedState, targetState, action, note, approvalRef] of steps) {
    command.run(
      `${membershipId}-${suffix}`,
      suffix.padEnd(64, suffix[0]),
      membershipId,
      context.storefront_id,
      context.content_version,
      context.content_hash,
      expectedState,
      targetState,
      action,
      context.published_revision_id,
      context.revision_hash,
      'test:catalog-reviewer',
      note,
      approvalRef
    );
  }
}

test('storefront migration is additive and only allows the two storefront keys', () => {
  const script = d1MigrationScript(migrationSql['0007_storefront_attribution.sql']);
  assert.match(script, /commerce_hebrew_membership_requires_approval/);
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames.slice(0, 6)) sqlite.exec(migrationSql[name]);
  const quoteSql = sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='catalog_quotes'").get().sql;
  const orderSql = sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='catalog_orders'").get().sql;
  sqlite.exec(script);
  sqlite.exec(script);
  assert.equal(sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='catalog_quotes'").get().sql, quoteSql);
  assert.equal(sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='catalog_orders'").get().sql, orderSql);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE sql LIKE '%religion%'").get().n, 0);
  const keys = sqlite.prepare('SELECT storefront_key,canonical_base,status,feature_flag FROM commerce_storefronts ORDER BY storefront_key').all()
    .map((row) => ({storefront_key: row.storefront_key, canonical_base: row.canonical_base, status: row.status, feature_flag: row.feature_flag}));
  assert.deepEqual(keys, [
    {storefront_key: 'CATHOLIC_CHRISTIAN', canonical_base: '/catholic', status: 'unpublished', feature_flag: null},
    {storefront_key: 'HEBREW_JEWISH', canonical_base: '/jewish', status: 'unpublished', feature_flag: null}
  ]);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_storefronts(id,storefront_key,canonical_base,status,content_version)
    VALUES('00000000-0000-5100-8000-000000000099','OTHER','/catholic','unpublished',1)`).run());
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_storefront_categories(id,storefront_id,slug,label)
    VALUES('category-hebrew-0001',?,'shabbat','Shabbat')`).run(HEBREW_STOREFRONT_ID), /HEBREW_CATEGORY_UNAPPROVED/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_categories').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 0);
});

test('an empty catalog backfills nothing and does not invent Hebrew memberships', async () => {
  const {sqlite, DB} = d1();
  const report = await backfillCatholicStorefront(DB);
  assert.deepEqual(report.missing_verified, [...VERIFIED_STABLE_IDS]);
  assert.equal(report.counts.assigned, 0);
  assert.equal(report.counts.hebrew_memberships, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 0);
  const repeat = await backfillCatholicStorefront(DB);
  assert.equal(repeat.counts.assigned, 0);
  assert.equal(repeat.counts.unchanged, 0);
  assert.deepEqual(repeat.missing_verified, [...VERIFIED_STABLE_IDS]);
});

test('verified display-only baseline is assigned only to Catholic and then appears on the public read', async () => {
  const {sqlite, DB} = d1();
  seedLegacy(sqlite);
  await reconcileBaseline(DB);
  const preBackfill = d1();
  await enableSeo(preBackfill.sqlite, preBackfill.DB);
  const before = await listPublicCatalog(preBackfill.DB);
  const legacyBefore = await getNonPublicLegacyArtwork(DB, 'art-001');
  await assert.rejects(() => getPublicArtwork(preBackfill.DB, 'art-001'), /not found/i);
  const report = await backfillCatholicStorefront(DB);
  const bindingReport = await backfillCatholicPublicationBindings(DB);
  await enableSeo(sqlite, DB);
  const after = await listPublicCatalog(DB);
  const artworkAfter = await getPublicArtwork(DB, 'art-001');
  assert.equal(before.total, 0);
  assert.equal(before.items.some((item) => item.id === 'art-001'), false);
  assert.equal(legacyBefore.photos[0].url, '/art-001-1.jpg');
  assert.equal(legacyBefore.photos[0].thumbnail_url, '/art-001-1.jpg');
  assert.equal(legacyBefore.photos[0].mime_type, 'image/jpeg');
  assert.equal(legacyBefore.photos[0].state, 'ready');
  assert.deepEqual(artworkAfter.photos, legacyBefore.photos);
  assert.deepEqual(after.items.find((item) => item.id === 'art-001').photos, legacyBefore.photos);
  assert.equal(after.total, 9);
  assert.equal(artworkAfter.id, 'art-001');
  assert.equal(artworkAfter.offered_for_sale, false);
  assert.equal(artworkAfter.sale_ready, false);
  assert.equal(after.items.every((item) => item.offered_for_sale === false && item.sale_ready === false), true);
  assert.equal(report.counts.assigned, 9);
  assert.equal(report.counts.quarantined, 0);
  assert.equal(report.counts.missing_verified, 0);
  assert.equal(report.counts.hebrew_memberships, 0);
  assert.equal(report.hashes_by_state.PUBLISHED.length, 9);
  assert.equal(bindingReport.inserted, 9);
  assert.equal(bindingReport.mismatch_count, 0);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_memberships m JOIN commerce_storefronts s ON s.id=m.storefront_id WHERE s.storefront_key='HEBREW_JEWISH'`).get().n, 0);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_memberships WHERE offered_for_sale=0 AND approval_ref='legacy-catholic-baseline-v1'`).get().n, 9);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media').get().n, 12);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media WHERE is_primary=1').get().n, 9);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_storefront_categories').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_carts').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_quotes').get().n, 0);
  const floral = await findStorefrontMembership(DB, 'CATHOLIC_CHRISTIAN', 'art-006');
  assert.equal(floral.public_title, 'Floral skull');
  assert.equal(floral.offered_for_sale, 0);
  assert.equal(await findStorefrontMembership(DB, 'HEBREW_JEWISH', 'art-006'), null);
  assert.equal((await listStorefrontMemberships(DB, 'HEBREW_JEWISH')).length, 0);
  const repeat = await backfillCatholicStorefront(DB);
  assert.equal(repeat.counts.assigned, 0);
  assert.equal(repeat.counts.unchanged, 9);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 9);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media').get().n, 12);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_audit_events WHERE actor='system:storefront-backfill'`).get().n, 9);
});

test('religious wording outside the verified ids is quarantined and never becomes a Hebrew membership', async () => {
  const {sqlite, DB} = d1();
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000003',
    revision: '10000000-0000-5001-8000-000000000003',
    asset: '10000000-0000-5002-8000-000000000003',
    stable: 'art-003',
    title: 'Menorah',
    source: 'system',
    offered: 1,
    price: 2500
  });
  seedLegacy(sqlite);
  await reconcileBaseline(DB);
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000099',
    revision: '10000000-0000-5001-8000-000000000099',
    asset: '10000000-0000-5002-8000-000000000099',
    stable: 'extra-faith-001',
    title: 'Menorah and Shabbat candlesticks',
    source: 'legacy_public'
  });
  const preBackfill = d1();
  await enableSeo(preBackfill.sqlite, preBackfill.DB);
  const before = await listPublicCatalog(preBackfill.DB);
  const report = await backfillCatholicStorefront(DB);
  await backfillCatholicPublicationBindings(DB);
  await enableSeo(sqlite, DB);
  const after = await listPublicCatalog(DB);
  assert.equal(before.total, 0);
  assert.equal(after.total, 8);
  assert.equal(after.items.some((item) => item.id === 'art-003' || item.id === 'extra-faith-001'), false);
  assert.equal((await listPublicCatalog(DB, {q: 'Menorah'})).total, 0);
  assert.equal(report.counts.assigned, 8);
  assert.equal(report.counts.hebrew_memberships, 0);
  const byId = new Map(report.quarantined.map((item) => [item.stable_id, item]));
  assert.equal(byId.get('art-003').reason, 'integrity');
  assert.ok(byId.get('art-003').problems.includes('not_legacy_public'));
  assert.ok(byId.get('art-003').problems.includes('priced'));
  assert.equal(byId.get('extra-faith-001').reason, 'unverified');
  assert.deepEqual(byId.get('extra-faith-001').problems, ['not_in_verified_baseline']);
  assert.equal(JSON.stringify(report.quarantined).includes('Menorah'), false);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_memberships m JOIN catalog_artworks a ON a.id=m.artwork_id WHERE a.stable_id IN ('art-003','extra-faith-001')`).get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships WHERE storefront_id=?').get(HEBREW_STOREFRONT_ID).n, 0);
  const repeat = await backfillCatholicStorefront(DB);
  assert.equal(repeat.counts.assigned, 0);
  assert.equal(repeat.counts.quarantined, 0);
  assert.equal(repeat.counts.unchanged, 10);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_review_queue').get().n, 2);
});

test('archived verified records stay out of the Catholic public read', async () => {
  const {sqlite, DB} = d1();
  seedLegacy(sqlite);
  await reconcileBaseline(DB);
  const artwork = LEGACY_BASELINE.find((item) => item.id === 'art-009');
  sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=1 WHERE artwork_id=?').run(artwork.artwork_id);
  const preBackfill = d1();
  await enableSeo(preBackfill.sqlite, preBackfill.DB);
  const before = await listPublicCatalog(preBackfill.DB);
  const report = await backfillCatholicStorefront(DB);
  await backfillCatholicPublicationBindings(DB);
  await enableSeo(sqlite, DB);
  const after = await listPublicCatalog(DB);
  assert.equal(before.total, 0);
  assert.equal(after.total, 8);
  assert.equal(after.items.some((item) => item.id === 'art-009'), false);
  const archived = report.assigned.find((item) => item.stable_id === 'art-009');
  assert.equal(archived.publication_state, 'ARCHIVED');
  assert.equal(report.hashes_by_state.ARCHIVED.length, 1);
  assert.equal(report.hashes_by_state.PUBLISHED.length, 8);
  const row = await findStorefrontMembership(DB, 'CATHOLIC_CHRISTIAN', 'art-009');
  assert.equal(row.publication_state, 'ARCHIVED');
  assert.equal(await findStorefrontMembership(DB, 'HEBREW_JEWISH', 'art-009'), null);
});

test('dry-run rolls back and an interrupted backfill leaves no partial rows', async () => {
  const dry = d1();
  seedLegacy(dry.sqlite);
  await reconcileBaseline(dry.DB);
  const preview = await backfillCatholicStorefront(dry.DB, {dryRun: true});
  assert.equal(preview.dry_run, true);
  assert.equal(preview.counts.assigned, 9);
  assert.equal(dry.sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 0);
  assert.equal(dry.sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_review_queue').get().n, 0);
  assert.equal(dry.sqlite.prepare(`SELECT count(*) AS n FROM catalog_audit_events WHERE actor='system:storefront-backfill'`).get().n, 0);
  const committed = await backfillCatholicStorefront(dry.DB);
  assert.deepEqual(committed.hashes_by_state, preview.hashes_by_state);
  assert.equal(dry.sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 9);

  const interrupted = d1();
  seedLegacy(interrupted.sqlite);
  await reconcileBaseline(interrupted.DB);
  const originalExec = interrupted.DB.exec;
  interrupted.DB.exec = async (sql) => {
    if (/^\s*COMMIT\b/i.test(sql)) throw new Error('interrupted');
    return originalExec(sql);
  };
  await assert.rejects(() => backfillCatholicStorefront(interrupted.DB), /interrupted/);
  assert.equal(interrupted.sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 0);
  assert.equal(interrupted.sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media').get().n, 0);
  assert.equal(interrupted.sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_review_queue').get().n, 0);
  assert.equal(interrupted.sqlite.prepare(`SELECT count(*) AS n FROM catalog_audit_events WHERE actor='system:storefront-backfill'`).get().n, 0);
  interrupted.DB.exec = originalExec;
  const recovered = await backfillCatholicStorefront(interrupted.DB);
  assert.equal(recovered.counts.assigned, 9);
  assert.equal(interrupted.sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, 9);
});

test('reviewer grants, carts, quotes, and order context stay storefront-scoped without changing owner login', async () => {
  const {sqlite, DB} = d1();
  seedLegacy(sqlite);
  await reconcileBaseline(DB);
  await backfillCatholicStorefront(DB);
  const membership = sqlite.prepare(`SELECT id,artwork_id FROM catalog_memberships WHERE storefront_slug='art-001'`).get();
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,publication_state,offered_for_sale,content_hash
    ) VALUES(?,?,?, 'probe-hebrew','Probe','PUBLISHED',0,?)`).run(
    `mh${membership.artwork_id}`, membership.artwork_id, HEBREW_STOREFRONT_ID, 'a'.repeat(64)
  ), /HEBREW_MEMBERSHIP_UNAPPROVED/);
  sqlite.exec('BEGIN');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,publication_state,offered_for_sale,approval_ref,content_hash
    ) VALUES(?,?,?, 'probe-hebrew','Probe','PUBLISHED',0,'reviewer-approved-fixture',?)`).run(
    `mh${membership.artwork_id}`, membership.artwork_id, HEBREW_STOREFRONT_ID, 'b'.repeat(64)
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships WHERE storefront_id=?').get(HEBREW_STOREFRONT_ID).n, 1);
  sqlite.exec('ROLLBACK');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships WHERE storefront_id=?').get(HEBREW_STOREFRONT_ID).n, 0);

  sqlite.prepare('INSERT INTO commerce_storefront_grants(id,account_subject,storefront_id,permission) VALUES(?,?,?,?)')
    .run('grant-catholic-editor1', 'reviewer-catholic-0001', CATHOLIC_STOREFRONT_ID, 'catalog_editor');
  assert.throws(() => sqlite.prepare('INSERT INTO commerce_storefront_grants(id,account_subject,storefront_id,permission) VALUES(?,?,?,?)')
    .run('grant-religion-000001', 'reviewer-catholic-0001', CATHOLIC_STOREFRONT_ID, 'religion_profile'));
  await assertStorefrontGrant(DB, 'reviewer-catholic-0001', 'CATHOLIC_CHRISTIAN', 'catalog_editor');
  await assert.rejects(() => assertStorefrontGrant(DB, 'reviewer-catholic-0001', 'HEBREW_JEWISH', 'content_reviewer'), {code: 'STOREFRONT_GRANT_DENIED'});
  await assert.rejects(() => assertStorefrontGrant(DB, 'reviewer-hebrew-unlisted', 'HEBREW_JEWISH', 'catalog_editor'), {code: 'STOREFRONT_GRANT_DENIED'});

  sqlite.prepare(`INSERT INTO commerce_storefront_carts(id,storefront_id,owner_key,status) VALUES(?,?,?,'active')`)
    .run('cart-catholic-0001', CATHOLIC_STOREFRONT_ID, 'guest-session-0001');
  sqlite.prepare(`INSERT INTO commerce_storefront_carts(id,storefront_id,owner_key,status) VALUES(?,?,?,'active')`)
    .run('cart-hebrew-000001', HEBREW_STOREFRONT_ID, 'guest-session-0001');
  sqlite.prepare('INSERT INTO commerce_storefront_cart_lines(id,cart_id,membership_id,quantity) VALUES(?,?,?,1)')
    .run('line-catholic-0001', 'cart-catholic-0001', membership.id);
  assert.throws(() => sqlite.prepare('INSERT INTO commerce_storefront_cart_lines(id,cart_id,membership_id,quantity) VALUES(?,?,?,1)')
    .run('line-hebrew-0000001', 'cart-hebrew-000001', membership.id), /CROSS_STORE_CART_LINE/);
  sqlite.prepare(`INSERT INTO commerce_storefront_quotes(id,storefront_id,membership_id,status) VALUES(?,?,?,'draft')`)
    .run('quote-catholic-0001', CATHOLIC_STOREFRONT_ID, membership.id);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_storefront_quotes(id,storefront_id,membership_id,status) VALUES(?,?,?,'draft')`)
    .run('quote-hebrew-000001', HEBREW_STOREFRONT_ID, membership.id), /CROSS_STORE_QUOTE/);
  sqlite.prepare(`INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES('binding-order-0001','order','order-ref-000001',?)`)
    .run(CATHOLIC_STOREFRONT_ID);
  assert.throws(() => sqlite.prepare('UPDATE commerce_context_bindings SET storefront_id=? WHERE id=?').run(HEBREW_STOREFRONT_ID, 'binding-order-0001'), /STOREFRONT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`DELETE FROM commerce_context_bindings WHERE id='binding-order-0001'`).run(), /STOREFRONT_CONTEXT_RETAINED/);
  sqlite.prepare(`INSERT INTO catalog_quotes(id,status,merchandise_cents,catalog_version,settings_version,expires_at) VALUES('quote-legacy-00001','incomplete',0,'legacy',1,?)`)
    .run(Math.floor(Date.now() / 1000) + 3600);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_quotes WHERE id='quote-legacy-00001'`).get().n, 1);

  const otherAsset = LEGACY_BASELINE.find((item) => item.id === 'art-002').photos[0].asset_id;
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,sort_order,is_primary)
    VALUES('media-cross-store-0001',?,?,0,0)`).run(membership.id, otherAsset), /MEMBERSHIP_MEDIA_OWNER/);
  assert.throws(() => sqlite.prepare('UPDATE catalog_memberships SET storefront_id=? WHERE id=?').run(HEBREW_STOREFRONT_ID, membership.id), /MEMBERSHIP_STOREFRONT_IMMUTABLE/);

  const auth = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
  assert.match(auth, /claims\.sub !== env\.SARAH_AUTH_SUB/);
  assert.doesNotMatch(auth, /storefront_key|HEBREW_JEWISH|CATHOLIC_CHRISTIAN/);
  const entry = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');
  assert.match(entry, /if \(calibrationMode\(env\)\) \{\s*await verifyCalibrationPublicationGuards\(env\.DB\);\s*await assertCommerceOriginDataReady\(env\.DB\);/);
  assert.match(entry, /await reconcileBaseline\(env\.DB\);\s*await backfillCatholicStorefront\(env\.DB\);/);
  assert.match(entry, /listPublicCatalog\(env\.DB/);
  assert.doesNotMatch(entry, /listNonPublicLegacyCatalog|getNonPublicLegacyArtwork/);
  const home = readFileSync(new URL('../../public/index.html', import.meta.url), 'utf8');
  const catholic = readFileSync(new URL('../../public/catholic/index.html', import.meta.url), 'utf8');
  assert.match(home, /data-page="storefront-choice"/);
  assert.match(catholic, /data-page="catalog"/);
  assert.match(catholic, /src="\/catalog\.js"/);
  assert.match(catholic, /data-storefront="catholic-christian"/);
  assert.doesNotMatch(home, /\/offertory/);
  const jewish = readFileSync(new URL('../../public/jewish/index.html', import.meta.url), 'utf8');
  assert.match(jewish, /<body data-page="catalog" data-storefront="hebrew-jewish">/);
  assert.match(jewish, /<script type="module" src="\/catalog\.js"><\/script>/);
  assert.match(jewish, /No merchandise is embedded in this page\./);
  assert.doesNotMatch(jewish, /data-(?:product|artwork)=|href="\/cart/);
});

test('a Hebrew membership never enters the Catholic public catalog or its media', async () => {
  const {sqlite, DB} = d1();
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000201',
    revision: '10000000-0000-5001-8000-000000000201',
    asset: '10000000-0000-5002-8000-000000000201',
    stable: 'hebrew-only-001',
    title: 'Menorah study',
    source: 'legacy_public'
  });
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000202',
    revision: '10000000-0000-5001-8000-000000000202',
    asset: '10000000-0000-5002-8000-000000000202',
    stable: 'catholic-draft-001',
    title: 'Draft crucifix',
    source: 'legacy_public'
  });
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000203',
    revision: '10000000-0000-5001-8000-000000000203',
    asset: '10000000-0000-5002-8000-000000000203',
    stable: 'catholic-live-001',
    title: 'Published crucifix',
    source: 'legacy_public',
    extraPhotos: [
      {asset: '10000000-0000-5002-8000-000000000204', path: '/omitted.jpg', alt: 'Omitted'},
      {asset: '10000000-0000-5002-8000-000000000205', path: '/unapproved.jpg', alt: 'Unapproved'}
    ]
  });
  const hash = 'a'.repeat(64);
  const insert = sqlite.prepare(`INSERT INTO catalog_memberships(id,artwork_id,storefront_id,storefront_slug,public_title,publication_state,offered_for_sale,approval_ref,content_hash)
    VALUES(?,?,?,?,?,?,0,?,?)`);
  insert.run('hebrew-member-0001', '10000000-0000-5000-8000-000000000201', HEBREW_STOREFRONT_ID, 'hebrew-only-001', 'Menorah study', 'DRAFT', null, hash);
  insert.run('catholic-draft-0001', '10000000-0000-5000-8000-000000000202', CATHOLIC_STOREFRONT_ID, 'catholic-draft-001', 'Draft crucifix', 'DRAFT', null, hash);
  insert.run('catholic-live-00001', '10000000-0000-5000-8000-000000000203', CATHOLIC_STOREFRONT_ID, 'catholic-live-001', 'Published crucifix', 'DRAFT', null, hash);
  sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref)
    VALUES('mm-catholic-0001','catholic-live-00001','10000000-0000-5002-8000-000000000203','Approved',0,1,'catholic-ok')`).run();
  sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version)
    VALUES('mm-hebrew-00001','hebrew-member-0001','10000000-0000-5002-8000-000000000201','Hebrew','en','ltr',0,1,'hebrew-ok',1)`).run();
  transitionMembershipToPublished(sqlite, 'hebrew-member-0001');
  transitionMembershipToPublished(sqlite, 'catholic-live-00001');
  // Normal writes cannot alter an approved media manifest. An explicit test-only
  // corruption setup retains the independent public-read defense assertion.
  const corruptMedia = sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref
    ) VALUES('mm-catholic-0002','catholic-live-00001','10000000-0000-5002-8000-000000000205','Blank approval',1,0,NULL)`);
  assert.throws(() => corruptMedia.run(), /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/);
  sqlite.exec('DROP TRIGGER catalog_membership_bound_media_insert');
  corruptMedia.run();
  sqlite.exec(migrationSql['0008_storefront_publication_workflow.sql']);
  await enableSeo(sqlite, DB);
  const listed = await listPublicCatalog(DB);
  assert.deepEqual(listed.items.map((item) => item.id), ['catholic-live-001']);
  assert.deepEqual(listed.items[0].photos, [{
    asset_id: '10000000-0000-5002-8000-000000000203',
    position: 0,
    is_main: true,
    alt: 'Approved',
    source_kind: 'legacy_public',
    mime_type: 'image/jpeg',
    width: null,
    height: null,
    byte_size: null,
    state: 'ready',
    url: '/catholic-live-001.jpg',
    thumbnail_url: '/catholic-live-001.jpg'
  }]);
  assert.equal(listed.categories.includes('Decorative art'), false);
  assert.equal((await listPublicCatalog(DB, {q: 'Menorah'})).total, 0);
  await assert.rejects(() => getPublicArtwork(DB, 'hebrew-only-001'), /not found/i);
  await assert.rejects(() => getPublicArtwork(DB, 'catholic-draft-001'), /not found/i);
  const catholic = await getPublicArtwork(DB, 'catholic-live-001');
  assert.equal(catholic.id, 'catholic-live-001');
  assert.deepEqual(catholic.photos, listed.items[0].photos);
  await assert.rejects(() => getManagedMedia(DB, '10000000-0000-5002-8000-000000000201', 'display', {publicOnly: true}), /not found/i);
  await assert.rejects(() => getManagedMedia(DB, '10000000-0000-5002-8000-000000000204', 'display', {publicOnly: true}), /not found/i);
  await assert.rejects(() => getManagedMedia(DB, '10000000-0000-5002-8000-000000000205', 'display', {publicOnly: true}), /not found/i);
  const catholicMedia = await getManagedMedia(DB, '10000000-0000-5002-8000-000000000203', 'display', {publicOnly: true});
  assert.equal(catholicMedia.legacy_path, '/catholic-live-001.jpg');
});

test('public catalog reads fail closed when the membership schema is absent', async () => {
  const {sqlite, DB} = d1(false);
  insertFixture(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000301',
    revision: '10000000-0000-5001-8000-000000000301',
    asset: '10000000-0000-5002-8000-000000000301',
    stable: 'legacy-visible-001',
    title: 'Should not leak',
    source: 'legacy_public'
  });
  for (const read of [() => listPublicCatalog(DB), () => getPublicArtwork(DB, 'legacy-visible-001'), () => getManagedMedia(DB, '10000000-0000-5002-8000-000000000301', 'display', {publicOnly: true})]) {
    await assert.rejects(read, (error) => {
      assert.equal(error.status, 503);
      assert.equal(error.message, 'Catalog temporarily unavailable');
      assert.equal(JSON.stringify(error).includes('Should not leak'), false);
      return true;
    });
  }
  const legacy = await listNonPublicLegacyCatalog(DB);
  assert.equal(legacy.items[0].title, 'Should not leak');
  assert.equal((await getNonPublicLegacyArtwork(DB, 'legacy-visible-001')).title, 'Should not leak');
});

test('runtime bootstrap keeps the old schema path and repairs a missing storefront index', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(migrationSql['0001_legacy_inventory.sql']);
  sqlite.exec(migrationSql['0002_private_image_objects.sql']);
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  const DB = {
    prepare(sql) { return wrap(sql); },
    async exec(sql) {
      for (const statement of sql.split('\n')) {
        assert.equal(statement.includes('\n'), false);
        if (statement.trim()) sqlite.exec(statement);
      }
    }
  };
  const revisioned = migrationSql['0003_revisioned_catalog.sql'];
  const commands = migrationSql['0004_settings_commands.sql'];
  const compliance = migrationSql['0005_listing_compliance.sql'];
  const governance = migrationSql['0006_ai_governance.sql'];
  const storefront = migrationSql['0007_storefront_attribution.sql'];
  resetSchemaReadinessForTest();
  await ensureSchema(DB, revisioned, commands, compliance, governance);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name LIKE 'catalog_%'").get().n, 42);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='commerce_storefronts'").get().n, 0);
  resetSchemaReadinessForTest();
  await ensureSchema(DB, revisioned, commands, compliance, governance, storefront);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='commerce_storefronts'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name LIKE 'catalog_%'").get().n, 46);
  sqlite.exec('DROP INDEX catalog_membership_one_primary');
  resetSchemaReadinessForTest();
  await ensureSchema(DB, revisioned, commands, compliance, governance, storefront);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_membership_one_primary'").get().n, 1);
  resetSchemaReadinessForTest();
});
