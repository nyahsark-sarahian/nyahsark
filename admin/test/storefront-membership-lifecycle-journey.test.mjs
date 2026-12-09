import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {reconcileBaseline} from '../src/catalog.js';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {backfillCatholicPublicationBindings, backfillCatholicStorefront} from '../src/storefront-backfill.js';
import {executeStorefrontMembershipAuthoring} from '../src/storefront-membership-authoring-service.js';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';
import {proxyPublicRequest} from '../../public-worker/gallery-worker.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');

const ORIGIN = 'https://nyahsark.com';
const OWNER = Object.freeze({subject: 'lifecycle-journey-owner', ownerSubject: 'lifecycle-journey-owner'});
const MIGRATIONS = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql',
  '0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];
const SEO_MIGRATION = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of MIGRATIONS) {
    sqlite.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  }
  sqlite.exec('PRAGMA foreign_keys=ON');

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

  return {
    sqlite,
    DB: {
      prepare(sql) {
        return wrap(sql);
      },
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
      },
      async exec(sql) {
        sqlite.exec(sql);
        return {count: 0};
      }
    }
  };
}

async function enableSeo(sqlite, DB) {
  await reconcileBaseline(DB);
  await backfillCatholicStorefront(DB);
  await backfillCatholicPublicationBindings(DB);
  sqlite.exec(SEO_MIGRATION);
  await reconcileStorefrontSeoBaselines(DB);
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
}

function seedPublishedArtwork(sqlite) {
  const artworkId = 'lifecycle-journey-artwork-0001';
  const stableId = 'lifecycle-journey-art-001';
  const revisionId = 'lifecycle-journey-revision-0001';
  const revisionHash = sha256('lifecycle-journey-revision-v1');
  const assets = [
    'lifecycle-journey-media-catholic',
    'lifecycle-journey-media-hebrew-main',
    'lifecycle-journey-media-hebrew-second'
  ];
  const snapshot = {
    title: 'Shared lifecycle revision must not escape',
    description: 'Shared lifecycle description must not escape',
    category: 'Shared lifecycle taxonomy',
    offered_for_sale: false,
    base_price_cents: null,
    width_eighths: 80,
    height_eighths: 96
  };

  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, stableId);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,source,title,description,category,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,'admin',?,?,?,80,96,0,?,?,?)`).run(
    revisionId,
    artworkId,
    snapshot.title,
    snapshot.description,
    snapshot.category,
    JSON.stringify(snapshot),
    revisionHash,
    'lifecycle-journey-fixture'
  );

  for (const [index, assetId] of assets.entries()) {
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(assetId, artworkId);
    sqlite.prepare(`INSERT INTO catalog_media_objects(object_key,asset_id,role,content_type,body)
      VALUES(?,?,'display','image/webp',?)`).run(
      `${assetId}:display`,
      assetId,
      Uint8Array.from([index + 1, 11, 21, 31])
    );
    sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
      VALUES(?,?,?,?,?)`).run(revisionId, assetId, index, index === 0 ? 1 : 0, `Lifecycle media ${index}`);
  }

  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,NULL)').run(artworkId);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,0)').run(artworkId);

  return {artworkId, stableId, revisionId, revisionHash, assets};
}

function authoringInput(fixture, storefrontKey) {
  const catholic = storefrontKey === 'CATHOLIC_CHRISTIAN';
  const media = catholic
    ? [{asset: fixture.assets[0], alt: 'Catholic lifecycle image', locale: 'en-US', direction: 'ltr'}]
    : [
        {asset: fixture.assets[1], alt: 'תמונה ראשית למחזור חיים', locale: 'he', direction: 'rtl'},
        {asset: fixture.assets[2], alt: 'תמונה נוספת למחזור חיים', locale: 'he', direction: 'rtl'}
      ];
  return {
    storefrontKey,
    action: 'CREATE',
    requestId: catholic ? 'lifecycle-catholic-create' : 'lifecycle-hebrew-create',
    artworkId: fixture.artworkId,
    storefrontSlug: catholic ? 'catholic-lifecycle-001' : 'hebrew-lifecycle-001',
    publicTitle: catholic ? 'Catholic lifecycle title' : 'כותרת מחזור חיים עברית',
    publicDescription: catholic ? 'Catholic lifecycle description only.' : 'תיאור מחזור חיים עברי נפרד.',
    taxonomyLabel: catholic ? 'Catholic lifecycle art' : 'אמנות מחזור חיים יהודית',
    offeredForSale: false,
    locale: catholic ? 'en-US' : 'he',
    direction: catholic ? 'ltr' : 'rtl',
    media: media.map((item, index) => ({
      mediaAssetId: item.asset,
      altText: item.alt,
      locale: item.locale,
      direction: item.direction,
      sortOrder: index,
      isPrimary: index === 0
    }))
  };
}

async function transition(DB, fixture, membership, storefrontKey, action, expectedState, requestId, extra = {}) {
  return executeStorefrontPublicationCommand(DB, {
    storefrontKey,
    membershipId: membership.membership_id,
    action,
    expectedState,
    expectedContentVersion: membership.content_version,
    expectedContentHash: membership.content_hash,
    artworkRevisionId: fixture.revisionId,
    artworkRevisionHash: fixture.revisionHash,
    requestId,
    ...extra
  }, OWNER);
}

async function publish(DB, fixture, membership, storefrontKey, label) {
  await transition(DB, fixture, membership, storefrontKey, 'SUBMIT_REVIEW', 'DRAFT', `${label}-submit`);
  await transition(DB, fixture, membership, storefrontKey, 'APPROVE', 'CONTENT_REVIEW', `${label}-approve`, {
    note: `Reviewed the exact ${label} content and media.`,
    approvalRef: `${label}-approval-reference`
  });
  await transition(DB, fixture, membership, storefrontKey, 'CATALOG_APPROVE', 'APPROVED', `${label}-catalog`);
  await transition(DB, fixture, membership, storefrontKey, 'PUBLISH', 'CATALOG_APPROVED', `${label}-publish`);
}

function lifecycleInput(membership, storefrontKey, action, expectedState, requestId) {
  return {
    storefrontKey,
    membershipId: membership.membership_id,
    action,
    expectedState,
    expectedContentVersion: membership.content_version,
    expectedContentHash: membership.content_hash,
    requestId,
    note: `${action === 'ARCHIVE' ? 'Archive' : 'Restore'} this exact storefront membership for integration verification.`
  };
}

function adminEnvironment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: ORIGIN,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    DB
  };
}

async function publicFetch(DB, path) {
  return entrypoint.default.fetch(new Request(ORIGIN + path), adminEnvironment(DB));
}

async function publicJson(DB, path) {
  const response = await publicFetch(DB, path);
  let body = null;
  try { body = await response.json(); } catch {}
  return {response, body};
}

function workerEnvironment(DB) {
  return {
    GALLERY_ORIGIN: ORIGIN,
    CATALOG_PUBLIC_ORIGIN: ORIGIN,
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {
      fetch(request) {
        return entrypoint.default.fetch(request, adminEnvironment(DB));
      }
    },
    ASSETS: {fetch: async () => new Response('unused')}
  };
}

async function distribution(DB, path) {
  return proxyPublicRequest(new Request(ORIGIN + path), workerEnvironment(DB));
}

async function storefrontSnapshot(DB, fixture) {
  const catholicList = await publicJson(DB, '/api/storefronts/catholic-christian/catalog?page_size=48&q=Catholic%20lifecycle%20title');
  const hebrewList = await publicJson(DB, `/api/storefronts/hebrew-jewish/catalog?page_size=48&q=${encodeURIComponent('כותרת מחזור חיים עברית')}`);
  const catholicDetail = await publicJson(DB, '/api/storefronts/catholic-christian/catalog/catholic-lifecycle-001');
  const hebrewDetail = await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/hebrew-lifecycle-001');
  const catholicMedia = await publicFetch(DB, `/catalog-media/catholic-christian/${fixture.assets[0]}/display`);
  const hebrewMedia = await publicFetch(DB, `/catalog-media/hebrew-jewish/${fixture.assets[1]}/display`);
  const catholicFeed = await distribution(DB, '/catholic/feed.json');
  const hebrewFeed = await distribution(DB, '/jewish/feed.json');
  const catholicSitemap = await distribution(DB, '/catholic/sitemap.xml');
  const hebrewSitemap = await distribution(DB, '/jewish/sitemap.xml');
  return {
    catholicList,
    hebrewList,
    catholicDetail,
    hebrewDetail,
    catholicMedia: {status: catholicMedia.status, bytes: [...new Uint8Array(await catholicMedia.arrayBuffer())]},
    hebrewMedia: {status: hebrewMedia.status, bytes: [...new Uint8Array(await hebrewMedia.arrayBuffer())]},
    catholicFeed: {status: catholicFeed.status, text: await catholicFeed.text()},
    hebrewFeed: {status: hebrewFeed.status, text: await hebrewFeed.text()},
    catholicSitemap: {status: catholicSitemap.status, text: await catholicSitemap.text()},
    hebrewSitemap: {status: hebrewSitemap.status, text: await hebrewSitemap.text()}
  };
}

function immutableMembershipSnapshot(sqlite, membershipId) {
  return {
    membership: sqlite.prepare(`SELECT id,artwork_id,storefront_id,storefront_slug,public_title,
        public_description,taxonomy_label,offered_for_sale,locale,direction,approval_ref,
        content_version,content_hash,published_at,created_at
      FROM catalog_memberships WHERE id=?`).get(membershipId),
    media: sqlite.prepare(`SELECT id,membership_id,media_asset_id,alt_text,locale,direction,
        sort_order,is_primary,approval_ref,content_version,created_at
      FROM catalog_membership_media WHERE membership_id=? ORDER BY sort_order,id`).all(membershipId),
    bindings: sqlite.prepare(`SELECT membership_id,storefront_id,artwork_revision_id,
        artwork_revision_hash,membership_content_version,membership_content_hash,
        approval_command_id,approved_at
      FROM catalog_membership_revision_bindings WHERE membership_id=? ORDER BY approved_at,approval_command_id`).all(membershipId),
    publicationEvents: sqlite.prepare(`SELECT id,command_id,request_hash,membership_id,storefront_id,
        expected_content_version,expected_content_hash,from_state,to_state,action,artwork_revision_id,
        artwork_revision_hash,actor_subject,note,approval_ref,created_at
      FROM catalog_membership_transition_events WHERE membership_id=? ORDER BY created_at,id`).all(membershipId)
  };
}

test('membership archive and private restore remove one store from every public surface without changing its peer or history', async () => {
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const fixture = seedPublishedArtwork(sqlite);

  const catholic = await executeStorefrontMembershipAuthoring(DB, authoringInput(fixture, 'CATHOLIC_CHRISTIAN'), OWNER);
  const hebrew = await executeStorefrontMembershipAuthoring(DB, authoringInput(fixture, 'HEBREW_JEWISH'), OWNER);
  await publish(DB, fixture, catholic, 'CATHOLIC_CHRISTIAN', 'lifecycle-catholic');
  await publish(DB, fixture, hebrew, 'HEBREW_JEWISH', 'lifecycle-hebrew');
  await enableSeo(sqlite, DB);

  const catholicStorefront = sqlite.prepare("SELECT id FROM commerce_storefronts WHERE storefront_key='CATHOLIC_CHRISTIAN'").get().id;
  sqlite.prepare(`INSERT INTO commerce_storefront_quotes(id,storefront_id,membership_id,status,price_cents)
    VALUES('lifecycle-quote-history-0001',?,?,'accepted',NULL)`).run(catholicStorefront, catholic.membership_id);
  sqlite.prepare(`INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id)
    VALUES('lifecycle-order-binding-0001','order','lifecycle-order-history-0001',?)`).run(catholicStorefront);

  const before = await storefrontSnapshot(DB, fixture);
  assert.equal(before.catholicList.response.status, 200);
  assert.equal(before.hebrewList.response.status, 200);
  assert.equal(before.catholicList.body.total, 1);
  assert.equal(before.hebrewList.body.total, 1);
  assert.equal(before.catholicDetail.response.status, 200);
  assert.equal(before.hebrewDetail.response.status, 200);
  assert.equal(before.catholicMedia.status, 200);
  assert.equal(before.hebrewMedia.status, 200);
  assert.match(before.catholicFeed.text, /catholic-lifecycle-001/);
  assert.match(before.hebrewFeed.text, /hebrew-lifecycle-001/);
  assert.match(before.catholicSitemap.text, /catholic-lifecycle-001/);
  assert.match(before.hebrewSitemap.text, /hebrew-lifecycle-001/);
  assert.equal((await publicJson(DB, '/api/storefronts/catholic-christian/catalog/hebrew-lifecycle-001')).response.status, 404);
  assert.equal((await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/catholic-lifecycle-001')).response.status, 404);

  const immutableBefore = immutableMembershipSnapshot(sqlite, catholic.membership_id);
  const archive = await executeStorefrontMembershipLifecycle(
    DB,
    lifecycleInput(catholic, 'CATHOLIC_CHRISTIAN', 'ARCHIVE', 'PUBLISHED', 'lifecycle-catholic-archive'),
    OWNER
  );
  assert.deepEqual({from: archive.from_state, to: archive.to_state, replay: archive.idempotent}, {
    from: 'PUBLISHED', to: 'ARCHIVED', replay: false
  });

  const archived = await storefrontSnapshot(DB, fixture);
  assert.equal(archived.catholicList.response.status, 200);
  assert.equal(archived.catholicList.body.total, 0);
  assert.equal(archived.catholicDetail.response.status, 404);
  assert.equal(archived.catholicMedia.status, 404);
  assert.equal(archived.catholicFeed.status, 200);
  assert.equal(JSON.parse(archived.catholicFeed.text).items.some((item) => item.url.includes('catholic-lifecycle-001')), false);
  assert.doesNotMatch(archived.catholicSitemap.text, /catholic-lifecycle-001/);
  assert.match(archived.catholicSitemap.text, /<loc>https:\/\/nyahsark\.com\/catholic<\/loc>/);

  assert.deepEqual(archived.hebrewList.body, before.hebrewList.body);
  assert.deepEqual(archived.hebrewDetail.body, before.hebrewDetail.body);
  assert.deepEqual(archived.hebrewMedia, before.hebrewMedia);
  assert.deepEqual(archived.hebrewFeed, before.hebrewFeed);
  assert.deepEqual(archived.hebrewSitemap, before.hebrewSitemap);
  assert.equal((await publicJson(DB, '/api/storefronts/catholic-christian/catalog/hebrew-lifecycle-001')).response.status, 404);
  assert.equal((await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/catholic-lifecycle-001')).response.status, 404);

  const restore = await executeStorefrontMembershipLifecycle(
    DB,
    lifecycleInput(catholic, 'CATHOLIC_CHRISTIAN', 'RESTORE', 'ARCHIVED', 'lifecycle-catholic-restore'),
    OWNER
  );
  assert.deepEqual({from: restore.from_state, to: restore.to_state, replay: restore.idempotent}, {
    from: 'ARCHIVED', to: 'UNPUBLISHED', replay: false
  });

  const restored = await storefrontSnapshot(DB, fixture);
  assert.equal(restored.catholicList.body.total, 0);
  assert.equal(restored.catholicDetail.response.status, 404);
  assert.equal(restored.catholicMedia.status, 404);
  assert.equal(JSON.parse(restored.catholicFeed.text).items.some((item) => item.url.includes('catholic-lifecycle-001')), false);
  assert.doesNotMatch(restored.catholicSitemap.text, /catholic-lifecycle-001/);
  assert.deepEqual(restored.hebrewList.body, before.hebrewList.body);
  assert.deepEqual(restored.hebrewDetail.body, before.hebrewDetail.body);
  assert.deepEqual(restored.hebrewMedia, before.hebrewMedia);
  assert.deepEqual(restored.hebrewFeed, before.hebrewFeed);
  assert.deepEqual(restored.hebrewSitemap, before.hebrewSitemap);

  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(catholic.membership_id).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(hebrew.membership_id).publication_state, 'PUBLISHED');
  assert.deepEqual(immutableMembershipSnapshot(sqlite, catholic.membership_id), immutableBefore);
  assert.deepEqual(
    {...sqlite.prepare('SELECT id,storefront_id,membership_id,status,price_cents FROM commerce_storefront_quotes WHERE id=?').get('lifecycle-quote-history-0001')},
    {id: 'lifecycle-quote-history-0001', storefront_id: catholicStorefront, membership_id: catholic.membership_id, status: 'accepted', price_cents: null}
  );
  assert.deepEqual(
    {...sqlite.prepare('SELECT id,resource_type,resource_id,storefront_id FROM commerce_context_bindings WHERE id=?').get('lifecycle-order-binding-0001')},
    {id: 'lifecycle-order-binding-0001', resource_type: 'order', resource_id: 'lifecycle-order-history-0001', storefront_id: catholicStorefront}
  );
  assert.deepEqual(
    sqlite.prepare('SELECT action,from_state,to_state FROM catalog_membership_lifecycle_events WHERE membership_id=? ORDER BY created_at,id')
      .all(catholic.membership_id).map((row) => ({...row})),
    [
      {action: 'ARCHIVE', from_state: 'PUBLISHED', to_state: 'ARCHIVED'},
      {action: 'RESTORE', from_state: 'ARCHIVED', to_state: 'UNPUBLISHED'}
    ]
  );
});

test('an unbound draft archives and restores to private DRAFT without requiring a live artwork head', async () => {
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
  const {sqlite, DB} = database();
  const artworkId = 'lifecycle-unbound-artwork-0001';
  const membershipId = 'lifecycle-unbound-membership-0001';
  const contentHash = sha256('lifecycle-unbound-draft-content');
  const catholicStorefront = sqlite.prepare("SELECT id FROM commerce_storefronts WHERE storefront_key='CATHOLIC_CHRISTIAN'").get().id;
  sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES(?, 'lifecycle-unbound-art-001')").run(artworkId);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,?,'DRAFT',0,'en-US','ltr',NULL,1,?)`).run(
    membershipId,
    artworkId,
    catholicStorefront,
    'lifecycle-unbound-draft',
    'Private unbound draft',
    'Never public during archive or restore.',
    'Private draft',
    contentHash
  );
  const membership = {membership_id: membershipId, content_version: 1, content_hash: contentHash};

  const archive = await executeStorefrontMembershipLifecycle(
    DB,
    lifecycleInput(membership, 'CATHOLIC_CHRISTIAN', 'ARCHIVE', 'DRAFT', 'lifecycle-unbound-archive'),
    OWNER
  );
  const restore = await executeStorefrontMembershipLifecycle(
    DB,
    lifecycleInput(membership, 'CATHOLIC_CHRISTIAN', 'RESTORE', 'ARCHIVED', 'lifecycle-unbound-restore'),
    OWNER
  );
  assert.deepEqual([archive.to_state, restore.to_state], ['ARCHIVED', 'DRAFT']);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(membershipId).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS total FROM catalog_membership_revision_bindings WHERE membership_id=?').get(membershipId).total, 0);
  await enableSeo(sqlite, DB);
  const privateDetail = await publicJson(DB, '/api/storefronts/catholic-christian/catalog/lifecycle-unbound-draft');
  assert.equal(privateDetail.response.status, 404, JSON.stringify(privateDetail.body));
  const feed = await distribution(DB, '/catholic/feed.json');
  assert.doesNotMatch(await feed.text(), /lifecycle-unbound-draft|Private unbound draft/);
});
