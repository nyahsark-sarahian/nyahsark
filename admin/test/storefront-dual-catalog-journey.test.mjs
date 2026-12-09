import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {executeStorefrontMembershipAuthoring} from '../src/storefront-membership-authoring-service.js';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {proxyPublicRequest} from '../../public-worker/gallery-worker.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');

const ORIGIN = 'https://nyahsark.com';
const OWNER = Object.freeze({subject: 'dual-catalog-owner', ownerSubject: 'dual-catalog-owner'});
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

function seedPublishedArtwork(sqlite) {
  const artworkId = 'dual-catalog-artwork-0001';
  const stableId = 'dual-catalog-art-001';
  const revisionId = 'dual-catalog-revision-0001';
  const revisionHash = sha256('dual-catalog-revision-v1');
  const assets = [
    'dual-catalog-media-catholic',
    'dual-catalog-media-hebrew-main',
    'dual-catalog-media-hebrew-second'
  ];
  const snapshot = {
    title: 'Shared revision title must not escape',
    description: 'Shared revision description must not escape',
    category: 'Shared revision taxonomy',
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
    'dual-catalog-fixture'
  );

  for (const [index, assetId] of assets.entries()) {
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(assetId, artworkId);
    sqlite.prepare(`INSERT INTO catalog_media_objects(object_key,asset_id,role,content_type,body)
      VALUES(?,?,'display','image/webp',?)`).run(
      `${assetId}:display`,
      assetId,
      Uint8Array.from([index + 1, 10, 20, 30])
    );
    sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
      VALUES(?,?,?,?,?)`).run(revisionId, assetId, index, index === 0 ? 1 : 0, `Shared revision media ${index}`);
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
    ? [{asset: fixture.assets[0], alt: 'Catholic membership image', locale: 'en-US', direction: 'ltr'}]
    : [
        {asset: fixture.assets[1], alt: 'תמונה ראשית', locale: 'he', direction: 'rtl'},
        {asset: fixture.assets[2], alt: 'תמונה נוספת', locale: 'he', direction: 'rtl'}
      ];
  return {
    storefrontKey,
    action: 'CREATE',
    requestId: catholic ? 'dual-author-catholic-create' : 'dual-author-hebrew-create',
    artworkId: fixture.artworkId,
    storefrontSlug: catholic ? 'catholic-independent-001' : 'hebrew-independent-001',
    publicTitle: catholic ? 'Catholic independent title' : 'כותרת עברית עצמאית',
    publicDescription: catholic ? 'Catholic catalog description only.' : 'תיאור עברי נפרד.',
    taxonomyLabel: catholic ? 'Catholic devotional art' : 'אמנות יהודית',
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
  const results = [];
  results.push(await transition(DB, fixture, membership, storefrontKey, 'SUBMIT_REVIEW', 'DRAFT', `${label}-submit`));
  results.push(await transition(DB, fixture, membership, storefrontKey, 'APPROVE', 'CONTENT_REVIEW', `${label}-approve`, {
    note: `Reviewed the exact ${label} content and media.`,
    approvalRef: `${label}-approval-reference`
  }));
  results.push(await transition(DB, fixture, membership, storefrontKey, 'CATALOG_APPROVE', 'APPROVED', `${label}-catalog`));
  results.push(await transition(DB, fixture, membership, storefrontKey, 'PUBLISH', 'CATALOG_APPROVED', `${label}-publish`));
  return results;
}

async function lifecycle(DB, membership, storefrontKey, action, expectedState, requestId) {
  return executeStorefrontMembershipLifecycle(DB, {
    storefrontKey,
    membershipId: membership.membership_id,
    action,
    expectedState,
    expectedContentVersion: membership.content_version,
    expectedContentHash: membership.content_hash,
    requestId,
    note: action === 'ARCHIVE'
      ? 'Owner archived this storefront membership.'
      : 'Owner restored this storefront membership privately.'
  }, OWNER);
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

function assertNoAuthorityLeak(serialized) {
  for (const forbidden of [
    'approval_ref', 'approval-reference', 'request_hash', 'actor_subject', 'membership_id',
    'content_hash', 'object_key', 'catalog_membership_transition', 'catalog_membership_authoring'
  ]) assert.equal(serialized.includes(forbidden), false, forbidden);
}

test('one revision completes two independent storefront journeys without cross-store leakage', async () => {
  resetSchemaReadinessForTest();
  const {sqlite, DB} = database();
  const fixture = seedPublishedArtwork(sqlite);

  const catholic = await executeStorefrontMembershipAuthoring(DB, authoringInput(fixture, 'CATHOLIC_CHRISTIAN'), OWNER);
  const hebrew = await executeStorefrontMembershipAuthoring(DB, authoringInput(fixture, 'HEBREW_JEWISH'), OWNER);
  assert.notEqual(catholic.membership_id, hebrew.membership_id);
  assert.equal(catholic.content_hash === hebrew.content_hash, false);

  const catholicWorkflow = await publish(DB, fixture, catholic, 'CATHOLIC_CHRISTIAN', 'dual-catholic');
  const hebrewWorkflow = await publish(DB, fixture, hebrew, 'HEBREW_JEWISH', 'dual-hebrew');
  assert.deepEqual(catholicWorkflow.map((result) => result.to_state), ['CONTENT_REVIEW', 'APPROVED', 'CATALOG_APPROVED', 'PUBLISHED']);
  assert.deepEqual(hebrewWorkflow.map((result) => result.to_state), ['CONTENT_REVIEW', 'APPROVED', 'CATALOG_APPROVED', 'PUBLISHED']);

  const catholicList = await publicJson(DB, '/api/storefronts/catholic-christian/catalog?page_size=48&q=Catholic%20independent%20title');
  const hebrewList = await publicJson(DB, `/api/storefronts/hebrew-jewish/catalog?page_size=48&q=${encodeURIComponent('כותרת עברית עצמאית')}`);
  assert.equal(catholicList.response.status, 200);
  assert.equal(hebrewList.response.status, 200);
  assert.equal(catholicList.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(hebrewList.response.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(catholicList.body.total, 1);
  assert.equal(hebrewList.body.total, 1);

  const catholicItem = catholicList.body.items.find((item) => item.storefront_slug === 'catholic-independent-001');
  const hebrewItem = hebrewList.body.items.find((item) => item.storefront_slug === 'hebrew-independent-001');
  assert.ok(catholicItem);
  assert.ok(hebrewItem);
  assert.deepEqual({
    id: catholicItem.id,
    key: catholicItem.storefront_key,
    slug: catholicItem.storefront_slug,
    title: catholicItem.title,
    description: catholicItem.description,
    category: catholicItem.category,
    locale: catholicItem.locale,
    direction: catholicItem.direction,
    media: catholicItem.photos.map((photo) => photo.asset_id)
  }, {
    id: fixture.stableId,
    key: 'CATHOLIC_CHRISTIAN',
    slug: 'catholic-independent-001',
    title: 'Catholic independent title',
    description: 'Catholic catalog description only.',
    category: 'Catholic devotional art',
    locale: 'en-US',
    direction: 'ltr',
    media: [fixture.assets[0]]
  });
  assert.deepEqual({
    id: hebrewItem.id,
    key: hebrewItem.storefront_key,
    slug: hebrewItem.storefront_slug,
    title: hebrewItem.title,
    description: hebrewItem.description,
    category: hebrewItem.category,
    locale: hebrewItem.locale,
    direction: hebrewItem.direction,
    media: hebrewItem.photos.map((photo) => photo.asset_id)
  }, {
    id: fixture.stableId,
    key: 'HEBREW_JEWISH',
    slug: 'hebrew-independent-001',
    title: 'כותרת עברית עצמאית',
    description: 'תיאור עברי נפרד.',
    category: 'אמנות יהודית',
    locale: 'he',
    direction: 'rtl',
    media: [fixture.assets[1], fixture.assets[2]]
  });

  const catholicSerialized = JSON.stringify(catholicList.body);
  const hebrewSerialized = JSON.stringify(hebrewList.body);
  assert.doesNotMatch(catholicSerialized, /כותרת|תיאור|אמנות|hebrew-independent|media-hebrew/);
  assert.doesNotMatch(hebrewSerialized, /Catholic independent|Catholic catalog|Catholic devotional|catholic-independent|media-catholic/);
  assert.doesNotMatch(catholicSerialized + hebrewSerialized, /Shared revision title|Shared revision description|Shared revision taxonomy/);
  assertNoAuthorityLeak(catholicSerialized);
  assertNoAuthorityLeak(hebrewSerialized);

  const catholicDetail = await publicJson(DB, '/api/storefronts/catholic-christian/catalog/catholic-independent-001');
  const hebrewDetail = await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/hebrew-independent-001');
  assert.equal(catholicDetail.response.status, 200);
  assert.equal(hebrewDetail.response.status, 200);
  assert.equal(catholicDetail.body.item.title, catholicItem.title);
  assert.equal(hebrewDetail.body.item.title, hebrewItem.title);
  assert.equal((await publicJson(DB, '/api/storefronts/catholic-christian/catalog/hebrew-independent-001')).response.status, 404);
  assert.equal((await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/catholic-independent-001')).response.status, 404);

  assert.equal((await publicFetch(DB, `/catalog-media/catholic-christian/${fixture.assets[0]}/display`)).status, 200);
  assert.equal((await publicFetch(DB, `/catalog-media/hebrew-jewish/${fixture.assets[1]}/display`)).status, 200);
  assert.equal((await publicFetch(DB, `/catalog-media/catholic-christian/${fixture.assets[1]}/display`)).status, 404);
  assert.equal((await publicFetch(DB, `/catalog-media/hebrew-jewish/${fixture.assets[0]}/display`)).status, 404);

  const catholicFeedResponse = await distribution(DB, '/catholic/feed.json');
  const hebrewFeedResponse = await distribution(DB, '/jewish/feed.json');
  const catholicSitemapResponse = await distribution(DB, '/catholic/sitemap.xml');
  const hebrewSitemapResponse = await distribution(DB, '/jewish/sitemap.xml');
  assert.equal(catholicFeedResponse.status, 200);
  assert.equal(hebrewFeedResponse.status, 200);
  assert.equal(catholicSitemapResponse.status, 200);
  assert.equal(hebrewSitemapResponse.status, 200);
  const catholicFeedText = await catholicFeedResponse.text();
  const hebrewFeedText = await hebrewFeedResponse.text();
  const catholicSitemap = await catholicSitemapResponse.text();
  const hebrewSitemap = await hebrewSitemapResponse.text();
  assert.match(catholicFeedText, /Catholic independent title/);
  assert.match(catholicFeedText, /catholic\/artwork\.html\?id=catholic-independent-001/);
  assert.doesNotMatch(catholicFeedText, /כותרת|hebrew-independent|media-hebrew/);
  assert.match(hebrewFeedText, /כותרת עברית עצמאית/);
  assert.match(hebrewFeedText, /jewish\/artwork\.html\?id=hebrew-independent-001/);
  assert.doesNotMatch(hebrewFeedText, /Catholic independent|catholic-independent|media-catholic/);
  assert.match(catholicSitemap, /catholic\/artwork\.html\?id=catholic-independent-001/);
  assert.doesNotMatch(catholicSitemap, /hebrew-independent|\/jewish/);
  assert.match(hebrewSitemap, /jewish\/artwork\.html\?id=hebrew-independent-001/);
  assert.doesNotMatch(hebrewSitemap, /catholic-independent|\/catholic/);
  assertNoAuthorityLeak(catholicFeedText + hebrewFeedText + catholicSitemap + hebrewSitemap);

  const preservedBeforeLifecycle = {
    binding_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(catholic.membership_id).n,
    media_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media WHERE membership_id=?').get(catholic.membership_id).n,
    transition_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(catholic.membership_id).n,
    global_order_position: sqlite.prepare('SELECT position FROM catalog_store_order WHERE artwork_id=?').get(fixture.artworkId).position
  };
  const archived = await lifecycle(
    DB,
    catholic,
    'CATHOLIC_CHRISTIAN',
    'ARCHIVE',
    'PUBLISHED',
    'dual-catholic-archive'
  );
  assert.equal(archived.to_state, 'ARCHIVED');
  const catholicAfter = await publicJson(DB, '/api/storefronts/catholic-christian/catalog?page_size=48&q=Catholic%20independent%20title');
  const hebrewAfter = await publicJson(DB, `/api/storefronts/hebrew-jewish/catalog?page_size=48&q=${encodeURIComponent('כותרת עברית עצמאית')}`);
  assert.equal(catholicAfter.body.total, 0);
  assert.equal(hebrewAfter.body.total, 1);
  assert.equal(hebrewAfter.body.items[0].storefront_slug, 'hebrew-independent-001');
  assert.equal((await publicJson(DB, '/api/storefronts/catholic-christian/catalog/catholic-independent-001')).response.status, 404);
  assert.equal((await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/hebrew-independent-001')).response.status, 200);
  assert.equal((await publicFetch(DB, `/catalog-media/catholic-christian/${fixture.assets[0]}/display`)).status, 404);
  assert.equal((await publicFetch(DB, `/catalog-media/hebrew-jewish/${fixture.assets[1]}/display`)).status, 200);

  const catholicFeedAfter = await distribution(DB, '/catholic/feed.json');
  const hebrewFeedAfter = await distribution(DB, '/jewish/feed.json');
  const catholicSitemapAfter = await distribution(DB, '/catholic/sitemap.xml');
  const catholicFeedAfterBody = await catholicFeedAfter.json();
  const hebrewFeedAfterText = await hebrewFeedAfter.text();
  const catholicSitemapAfterText = await catholicSitemapAfter.text();
  assert.equal(catholicFeedAfterBody.items.some((item) => item.url.includes('catholic-independent-001')), false);
  assert.match(hebrewFeedAfterText, /hebrew-independent-001/);
  assert.doesNotMatch(hebrewFeedAfterText, /catholic-independent-001/);
  assert.match(catholicSitemapAfterText, /<loc>https:\/\/nyahsark\.com\/catholic<\/loc>/);
  assert.doesNotMatch(catholicSitemapAfterText, /catholic-independent-001/);

  const restored = await lifecycle(
    DB,
    catholic,
    'CATHOLIC_CHRISTIAN',
    'RESTORE',
    'ARCHIVED',
    'dual-catholic-restore'
  );
  assert.equal(restored.to_state, 'UNPUBLISHED');
  assert.equal((await publicJson(DB, '/api/storefronts/catholic-christian/catalog/catholic-independent-001')).response.status, 404);
  assert.equal((await publicJson(DB, '/api/storefronts/hebrew-jewish/catalog/hebrew-independent-001')).response.status, 200);
  assert.equal((await publicFetch(DB, `/catalog-media/catholic-christian/${fixture.assets[0]}/display`)).status, 404);
  assert.equal((await publicFetch(DB, `/catalog-media/hebrew-jewish/${fixture.assets[1]}/display`)).status, 200);
  assert.deepEqual({
    binding_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(catholic.membership_id).n,
    media_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_media WHERE membership_id=?').get(catholic.membership_id).n,
    transition_count: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(catholic.membership_id).n,
    global_order_position: sqlite.prepare('SELECT position FROM catalog_store_order WHERE artwork_id=?').get(fixture.artworkId).position
  }, preservedBeforeLifecycle);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_events WHERE membership_id=?').get(catholic.membership_id).n, 2);

  const states = sqlite.prepare(`SELECT s.storefront_key,m.publication_state
    FROM catalog_memberships m JOIN commerce_storefronts s ON s.id=m.storefront_id
    WHERE m.id IN (?,?) ORDER BY s.storefront_key`).all(catholic.membership_id, hebrew.membership_id);
  assert.deepEqual(states.map((row) => [row.storefront_key, row.publication_state]), [
    ['CATHOLIC_CHRISTIAN', 'UNPUBLISHED'],
    ['HEBREW_JEWISH', 'PUBLISHED']
  ]);
});
