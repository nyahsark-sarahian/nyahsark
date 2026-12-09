import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {executeStorefrontMembershipOrder, getStorefrontMembershipOrder} = await import('../src/storefront-membership-ordering-service.js');
const {executeStorefrontMembershipSeo} = await import('../src/storefront-membership-seo-service.js');
const {executeStorefrontPublicationCommand} = await import('../src/storefront-publication-service.js');
const {executeStorefrontSubjectTags} = await import('../src/storefront-subject-tag-service.js');

const origin = 'https://nyahsark.com';
const OWNER = Object.freeze({subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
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
    }
  };
}

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: origin,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    DB
  };
}

async function catalog(DB, path) {
  const response = await entrypoint.default.fetch(new Request(origin + path), environment(DB));
  const body = await response.json();
  return {response, body};
}

function artwork(sqlite, {artwork, revision, stable, title, price, photos}) {
  const snapshot = {
    title,
    description: 'Revision description',
    category: 'Revision category',
    offered_for_sale: true,
    base_price_cents: price,
    width_eighths: 80,
    height_eighths: 96
  };
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,source,title,description,category,base_price_cents,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,'legacy_public',?, 'Revision description','Revision category',?,80,96,1,?,'hashhashhashhash','test')`).run(
    revision, artwork, title, price, JSON.stringify(snapshot)
  );
  for (const [index, photo] of photos.entries()) {
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(photo.id, artwork);
    sqlite.prepare(`INSERT INTO catalog_media_objects(object_key,asset_id,role,content_type,body)
      VALUES(?,?, 'display','image/webp',?)`).run(`${photo.id}:display`, photo.id, Uint8Array.from([index + 1, 2, 3, 4]));
    sqlite.prepare('INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text) VALUES(?,?,?,?,?)').run(
      revision, photo.id, index, index === 0 ? 1 : 0, 'Revision alt'
    );
  }
  const packing = `packing-${stable}`;
  const configuration = `configuration-${stable}`;
  sqlite.prepare(`INSERT INTO catalog_packing_profiles(
      id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit
    ) VALUES(?,'Catalog box',12,10,3,'in',16,'oz')`).run(packing);
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
      revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
    ) VALUES(?,?,'Artwork',1,0,?,0)`).run(revision, configuration, packing);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version)
    VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,?)').run(artwork, price === 5000 ? 2 : null);
  const position = Number(sqlite.prepare('SELECT coalesce(max(position)+1,0) AS n FROM catalog_store_order').get().n);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,?)').run(artwork, position);
}

async function runMembershipTransitions(DB, sqlite, id, transitions) {
  const context = sqlite.prepare(`SELECT m.storefront_id,s.storefront_key,m.content_version,m.content_hash,
      h.published_revision_id,r.content_hash AS revision_hash,sh.seo_version,sh.seo_hash
    FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id
    JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
    JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
    LEFT JOIN catalog_membership_seo_heads sh ON sh.membership_id=m.id
    WHERE m.id=?`).get(id);
  for (const [step, expectedState, targetState, action, note, approvalRef] of transitions) {
    assert.equal(targetState, ({
      SUBMIT_REVIEW: 'CONTENT_REVIEW', APPROVE: 'APPROVED', CHANGES_REQUIRED: 'CHANGES_REQUIRED',
      REJECT: 'REJECTED', CATALOG_APPROVE: 'CATALOG_APPROVED', PUBLISH: 'PUBLISHED', UNPUBLISH: 'UNPUBLISHED'
    })[action]);
    await executeStorefrontPublicationCommand(DB, {
      storefrontKey: context.storefront_key,
      membershipId: id,
      action,
      expectedState,
      expectedContentVersion: Number(context.content_version),
      expectedContentHash: context.content_hash,
      expectedSeoVersion: Number(context.seo_version),
      expectedSeoHash: context.seo_hash,
      artworkRevisionId: context.published_revision_id,
      artworkRevisionHash: context.revision_hash,
      requestId: `${id}-${step}`,
      note,
      approvalRef
    }, OWNER);
  }
}

async function membership(DB, sqlite, {
  id,
  artwork,
  storefront,
  slug,
  title,
  description,
  taxonomy,
  offered,
  approval,
  mediaRowId,
  mediaId,
  mediaAlt,
  mediaApproval,
  locale = 'en-US',
  direction = 'ltr'
}) {
  const contentHash = 'b'.repeat(64);
  sqlite.prepare(`INSERT INTO catalog_memberships(id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,publication_state,offered_for_sale,locale,direction,approval_ref,content_hash)
    VALUES(?,?,?,?,?,?,?,'DRAFT',?,?,?,NULL,?)`).run(
    id, artwork, storefront, slug, title, description, taxonomy, offered, locale, direction, contentHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref
    ) VALUES(?,?,?,?,0,1,?)`).run(mediaRowId, id, mediaId, mediaAlt, mediaApproval);
  const seo = await executeStorefrontMembershipSeo(DB, {
    storefrontKey: storefront === CATHOLIC_STOREFRONT_ID ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId: id,
    requestId: `${id}-seo-v1`,
    expectedMembershipContentVersion: 1,
    expectedMembershipContentHash: contentHash,
    expectedSeoVersion: null,
    expectedSeoHash: null,
    seoTitle: `${title} SEO`,
    metaDescription: description,
    note: 'Public catalog API SEO fixture.'
  }, OWNER);
  assert.equal(seo.seo_version, 1);
  await runMembershipTransitions(DB, sqlite, id, [
    ['submit', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW', null, null],
    ['approve', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', 'Membership content reviewed', approval || 'reviewed-membership-v1']
  ]);
}

async function publishMembership(DB, sqlite, id) {
  await runMembershipTransitions(DB, sqlite, id, [
    ['catalog', 'APPROVED', 'CATALOG_APPROVED', 'CATALOG_APPROVE', null, null],
    ['publish', 'CATALOG_APPROVED', 'PUBLISHED', 'PUBLISH', null, null]
  ]);
}

test('publicApi returns only the published Catholic membership copy and gallery', async () => {
  resetSchemaReadinessForTest();
  const {sqlite, DB} = database();
  const ready = await catalog(DB, '/api/catalog');
  assert.equal(ready.response.status, 200);
  assert.equal(ready.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');

  artwork(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000401',
    revision: '10000000-0000-5001-8000-000000000401',
    stable: 'shared-art-001',
    title: 'Shared revision title',
    price: 100,
    photos: [{id: 'catholicphoto0001'}, {id: 'jewishphoto000001'}]
  });
  artwork(sqlite, {
    artwork: '10000000-0000-5000-8000-000000000402',
    revision: '10000000-0000-5001-8000-000000000402',
    stable: 'priced-art-001',
    title: 'Priced revision title',
    price: 5000,
    photos: [{id: 'pricedphoto000001'}]
  });
  await membership(DB, sqlite, {
    id: 'catholic-shared-0001', artwork: '10000000-0000-5000-8000-000000000401', storefront: CATHOLIC_STOREFRONT_ID,
    slug: 'catholic-shared-001', title: 'Catholic membership copy', description: 'Catholic description', taxonomy: 'Catholic taxonomy', offered: 0, approval: null,
    mediaRowId: 'mm-catholic-photo', mediaId: 'catholicphoto0001', mediaAlt: 'Catholic gallery', mediaApproval: 'catholic-ok'
  });
  await membership(DB, sqlite, {
    id: 'jewish-shared-00001', artwork: '10000000-0000-5000-8000-000000000401', storefront: HEBREW_STOREFRONT_ID,
    slug: 'jewish-shared-001', title: 'Jewish membership copy', description: 'Jewish description', taxonomy: 'Jewish taxonomy', offered: 0, approval: 'hebrew-ok',
    mediaRowId: 'mm-jewish-photo01', mediaId: 'jewishphoto000001', mediaAlt: 'Jewish gallery', mediaApproval: 'hebrew-ok', locale: 'he', direction: 'rtl'
  });
  await membership(DB, sqlite, {
    id: 'catholic-priced-0001', artwork: '10000000-0000-5000-8000-000000000402', storefront: CATHOLIC_STOREFRONT_ID,
    slug: 'priced-art-001', title: 'Priced Catholic copy', description: 'Priced description', taxonomy: 'Catholic taxonomy', offered: 1, approval: null,
    mediaRowId: 'mm-priced-photo01', mediaId: 'pricedphoto000001', mediaAlt: 'Priced gallery', mediaApproval: 'catholic-ok'
  });
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor)
    VALUES('assess-priced-0001','10000000-0000-5000-8000-000000000402','10000000-0000-5001-8000-000000000402','canonical-listing-v1','allow','deterministic','[]','[]','[]','test')`).run();
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?q=Jewish%20membership%20copy')).body.total, 0);
  await publishMembership(DB, sqlite, 'catholic-shared-0001');
  await publishMembership(DB, sqlite, 'jewish-shared-00001');
  await publishMembership(DB, sqlite, 'catholic-priced-0001');

  const found = await catalog(DB, '/api/catalog?q=Catholic%20membership%20copy&faith=jewish&religion=jewish');
  assert.equal(found.response.status, 200);
  assert.equal(found.body.total, 1);
  assert.equal(found.body.items[0].id, 'shared-art-001');
  assert.equal(found.body.items[0].storefront_slug, 'catholic-shared-001');
  assert.equal(found.body.items[0].title, 'Catholic membership copy');
  assert.equal(found.body.items[0].description, 'Catholic description');
  assert.equal(found.body.items[0].category, 'Catholic taxonomy');
  assert.equal(found.body.items[0].offered_for_sale, false);
  assert.equal(found.body.items[0].base_price_cents, null);
  assert.deepEqual(found.body.items[0].photos.map((photo) => ({asset_id: photo.asset_id, alt: photo.alt})), [{asset_id: 'catholicphoto0001', alt: 'Catholic gallery'}]);
  assert.equal(JSON.stringify(found.body).includes('Jewish membership copy'), false);
  assert.equal(JSON.stringify(found.body).includes('Shared revision title'), false);

  assert.equal((await catalog(DB, '/api/catalog?q=Jewish%20membership%20copy')).body.total, 0);
  assert.equal((await catalog(DB, '/api/catalog?q=Shared%20revision%20title')).body.total, 0);
  assert.equal((await catalog(DB, '/api/catalog?category=Catholic%20taxonomy')).body.items.some((item) => item.id === 'shared-art-001'), true);
  assert.equal((await catalog(DB, '/api/catalog?category=Revision%20category')).body.total, 0);
  assert.equal((await catalog(DB, '/api/catalog?category=Jewish%20taxonomy')).body.total, 0);
  const categories = (await catalog(DB, '/api/catalog')).body.categories;
  assert.equal(categories.includes('Catholic taxonomy'), true);
  assert.equal(categories.includes('Jewish taxonomy'), false);
  assert.equal(categories.includes('Revision category'), false);

  const priced = await catalog(DB, '/api/catalog?sort=price_asc&page_size=48');
  const ids = priced.body.items.map((item) => item.id);
  assert.ok(ids.indexOf('priced-art-001') < ids.indexOf('shared-art-001'));
  assert.equal(priced.body.items.find((item) => item.id === 'priced-art-001').offered_for_sale, true);
  assert.equal(priced.body.items.find((item) => item.id === 'priced-art-001').base_price_cents, 5000);
  assert.equal((await catalog(DB, '/api/catalog?availability=in_stock')).body.items.some((item) => item.id === 'shared-art-001'), false);
  assert.equal((await catalog(DB, '/api/catalog?availability=in_stock')).body.items.some((item) => item.id === 'priced-art-001'), true);
  assert.equal((await catalog(DB, '/api/catalog?availability=display_only&page_size=48')).body.items.some((item) => item.id === 'shared-art-001'), true);
  const priceWindow = await catalog(DB, '/api/catalog?price_min=5000&price_max=5000&page_size=48');
  assert.equal(priceWindow.body.items.some((item) => item.id === 'priced-art-001'), true);
  assert.equal(priceWindow.body.items.some((item) => item.id === 'shared-art-001'), false);
  assert.equal((await catalog(DB, '/api/catalog?price_min=5001&page_size=48')).body.items.some((item) => item.id === 'priced-art-001'), false);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?price_min=0&price_max=5000&page_size=48')).body.items.some((item) => item.id === 'priced-art-001'), false);
  assert.equal((await catalog(DB, '/api/catalog?price_min=nope')).response.status, 400);
  assert.equal((await catalog(DB, '/api/catalog?price_min=6000&price_max=5000')).response.status, 400);
  const pricedMembership = sqlite.prepare('SELECT content_version,content_hash FROM catalog_memberships WHERE id=?').get('catholic-priced-0001');
  const tagged = await executeStorefrontSubjectTags(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: 'catholic-priced-0001',
    requestId: 'subject-tags-request-0001',
    expectedContentVersion: Number(pricedMembership.content_version),
    expectedContentHash: pricedMembership.content_hash,
    tags: ['Saint Joseph']
  }, OWNER);
  assert.equal(tagged.idempotent, false);
  assert.equal(tagged.tags[0].key, 'saint joseph');
  const replayed = await executeStorefrontSubjectTags(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: 'catholic-priced-0001',
    requestId: 'subject-tags-request-0001',
    expectedContentVersion: Number(pricedMembership.content_version),
    expectedContentHash: pricedMembership.content_hash,
    tags: ['Saint Joseph']
  }, OWNER);
  assert.equal(replayed.idempotent, true);
  await assert.rejects(() => executeStorefrontSubjectTags(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: 'catholic-priced-0001',
    requestId: 'subject-tags-request-0001',
    expectedContentVersion: Number(pricedMembership.content_version),
    expectedContentHash: pricedMembership.content_hash,
    tags: ['Saint Jude']
  }, OWNER), (error) => error.status === 409);
  const bySubject = await catalog(DB, '/api/catalog?subject=Saint%20Joseph&page_size=48');
  assert.equal(bySubject.body.items.some((item) => item.id === 'priced-art-001'), true);
  assert.equal(bySubject.body.items.some((item) => item.id === 'shared-art-001'), false);
  assert.equal(bySubject.body.subjects.includes('Saint Joseph'), true);
  assert.equal((await catalog(DB, '/api/catalog?subject=Saint%20Jude&page_size=48')).body.total, 0);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?subject=Saint%20Joseph&page_size=48')).body.total, 0);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?page_size=48')).body.subjects.includes('Saint Joseph'), false);

  const legacy = await catalog(DB, '/api/catalog/shared-art-001');
  const slug = await catalog(DB, '/api/catalog/catholic-shared-001');
  assert.equal(legacy.response.status, 200);
  assert.equal(legacy.body.item.title, 'Catholic membership copy');
  assert.equal(legacy.body.item.storefront_slug, 'catholic-shared-001');
  assert.equal(Number.isSafeInteger(legacy.body.item.store_position), true);
  assert.deepEqual(slug.body.item, legacy.body.item);
  assert.equal((await catalog(DB, '/api/catalog/jewish-shared-001')).response.status, 404);

  const catholicMedia = await entrypoint.default.fetch(new Request(origin + '/catalog-media/catholicphoto0001/display'), environment(DB));
  const jewishMedia = await entrypoint.default.fetch(new Request(origin + '/catalog-media/jewishphoto000001/display'), environment(DB));
  assert.equal(catholicMedia.status, 200);
  assert.equal(catholicMedia.headers.get('content-type'), 'image/webp');
  assert.equal(jewishMedia.status, 404);
  assert.equal((await catalog(DB, '/api/catalog?storefront=HEBREW_JEWISH')).response.status, 404);
  assert.equal((await catalog(DB, '/api/catalog?storefront=catholic')).response.status, 404);
  assert.equal((await catalog(DB, '/api/catalog?storefront_key=CATHOLIC_CHRISTIAN&q=Catholic%20membership%20copy')).body.total, 1);

  const scopedCatholic = await catalog(DB, '/api/storefronts/catholic-christian/catalog?q=Catholic%20membership%20copy');
  assert.equal(scopedCatholic.response.status, 200);
  assert.equal(scopedCatholic.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(scopedCatholic.body.total, 1);
  assert.equal(Number.isSafeInteger(scopedCatholic.body.order_version), true);
  assert.equal(scopedCatholic.body.items[0].storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(scopedCatholic.body.items[0].store_position, legacy.body.item.store_position);
  assert.equal(scopedCatholic.body.items[0].title, 'Catholic membership copy');
  assert.equal(scopedCatholic.body.items[0].locale, 'en-US');
  assert.equal(scopedCatholic.body.items[0].direction, 'ltr');
  assert.equal(scopedCatholic.body.items[0].photos[0].url, '/catalog-media/catholic-christian/catholicphoto0001/display');
  assert.equal(JSON.stringify(scopedCatholic.body).includes('Jewish membership copy'), false);
  const pinnedCatholic = await catalog(DB,
    `/api/storefronts/catholic-christian/catalog?order_version=${scopedCatholic.body.order_version}`);
  assert.equal(pinnedCatholic.response.status, 200);
  assert.equal(pinnedCatholic.body.order_version, scopedCatholic.body.order_version);
  assert.equal((await catalog(DB,
    `/api/storefronts/catholic-christian/catalog?order_version=${scopedCatholic.body.order_version + 1}`)).response.status, 409);

  const scopedJewish = await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?q=Jewish%20membership%20copy&faith=catholic&religion=catholic');
  assert.equal(scopedJewish.response.status, 200);
  assert.equal(scopedJewish.response.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(scopedJewish.body.total, 1);
  assert.equal(Number.isSafeInteger(scopedJewish.body.order_version), true);
  assert.equal(scopedJewish.body.items[0].id, 'shared-art-001');
  assert.equal(scopedJewish.body.items[0].storefront_key, 'HEBREW_JEWISH');
  assert.equal(scopedJewish.body.items[0].storefront_slug, 'jewish-shared-001');
  assert.equal(scopedJewish.body.items[0].title, 'Jewish membership copy');
  assert.equal(scopedJewish.body.items[0].description, 'Jewish description');
  assert.equal(scopedJewish.body.items[0].category, 'Jewish taxonomy');
  assert.equal(scopedJewish.body.items[0].locale, 'he');
  assert.equal(scopedJewish.body.items[0].direction, 'rtl');
  assert.equal(scopedJewish.body.items[0].store_position, 1);
  assert.deepEqual(scopedJewish.body.items[0].photos.map((photo) => ({asset_id: photo.asset_id, alt: photo.alt, url: photo.url})), [{
    asset_id: 'jewishphoto000001',
    alt: 'Jewish gallery',
    url: '/catalog-media/hebrew-jewish/jewishphoto000001/display'
  }]);
  assert.equal(JSON.stringify(scopedJewish.body).includes('Catholic membership copy'), false);
  assert.deepEqual(scopedJewish.body.categories, ['Jewish taxonomy']);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?category=Jewish%20taxonomy')).body.total, 1);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?category=Catholic%20taxonomy')).body.total, 0);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?availability=display_only')).body.total, 1);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?availability=in_stock')).body.total, 0);

  const jewishByStable = await catalog(DB, '/api/storefronts/hebrew-jewish/catalog/shared-art-001');
  const jewishBySlug = await catalog(DB, '/api/storefronts/hebrew-jewish/catalog/jewish-shared-001');
  assert.equal(jewishByStable.response.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.deepEqual(jewishBySlug.body.item, jewishByStable.body.item);
  assert.equal(jewishByStable.body.item.title, 'Jewish membership copy');
  assert.equal(jewishByStable.body.item.store_position, 1);
  assert.equal((await catalog(DB, '/api/storefronts/hebrew-jewish/catalog/catholic-shared-001')).response.status, 404);
  assert.equal((await catalog(DB, '/api/storefronts/catholic-christian/catalog/jewish-shared-001')).response.status, 404);

  const scopedJewishMedia = await entrypoint.default.fetch(new Request(origin + '/catalog-media/hebrew-jewish/jewishphoto000001/display'), environment(DB));
  const crossStoreJewishMedia = await entrypoint.default.fetch(new Request(origin + '/catalog-media/catholic-christian/jewishphoto000001/display'), environment(DB));
  const crossStoreCatholicMedia = await entrypoint.default.fetch(new Request(origin + '/catalog-media/hebrew-jewish/catholicphoto0001/display'), environment(DB));
  assert.equal(scopedJewishMedia.status, 200);
  assert.equal(scopedJewishMedia.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(scopedJewishMedia.headers.get('cache-control'), 'no-store, no-transform');
  assert.equal(crossStoreJewishMedia.status, 404);
  assert.equal(crossStoreCatholicMedia.status, 404);

  const manifest = await getStorefrontMembershipOrder(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    page: 1,
    pageSize: 100,
    orderVersion: scopedCatholic.body.order_version
  }, {subject: 'owner:public-catalog-test', ownerSubject: 'owner:public-catalog-test'});
  assert.equal(manifest.total >= 11, true);
  const reorderedIds = [
    'catholic-priced-0001',
    'catholic-shared-0001',
    ...manifest.items.map((entry) => entry.membership_id)
      .filter((id) => id !== 'catholic-priced-0001' && id !== 'catholic-shared-0001')
  ];
  const reordered = await executeStorefrontMembershipOrder(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    requestId: 'catholic-public-order-test-0001',
    expectedVersion: scopedCatholic.body.order_version,
    orderedMembershipIds: reorderedIds,
    note: 'Reorder the Catholic public catalog for isolation testing.'
  }, {subject: 'owner:public-catalog-test', ownerSubject: 'owner:public-catalog-test'});
  assert.equal(reordered.order_version, scopedCatholic.body.order_version + 1);
  const reorderedCatholic = await catalog(DB,
    `/api/storefronts/catholic-christian/catalog?page_size=48&order_version=${reordered.order_version}`);
  assert.deepEqual(reorderedCatholic.body.items.slice(0, 2).map((entry) => [entry.id, entry.store_position]), [
    ['priced-art-001', 1],
    ['shared-art-001', 2]
  ]);
  const legacyAfterCatholicReorder = await catalog(DB, '/api/catalog?page_size=48');
  assert.deepEqual(legacyAfterCatholicReorder.body.items
    .filter((entry) => entry.id === 'shared-art-001' || entry.id === 'priced-art-001')
    .map((entry) => [entry.id, entry.store_position]), [
    ['shared-art-001', legacy.body.item.store_position],
    ['priced-art-001', legacy.body.item.store_position + 1]
  ]);
  const jewishAfterCatholicReorder = await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?page_size=48');
  assert.equal(jewishAfterCatholicReorder.body.order_version, scopedJewish.body.order_version);
  assert.deepEqual(jewishAfterCatholicReorder.body.items.map((entry) => [entry.id, entry.store_position]), [
    ['shared-art-001', 1]
  ]);

  for (const path of [
    '/api/storefronts/constructor/catalog',
    '/api/storefronts/toString/catalog',
    '/api/storefronts/__proto__/catalog',
    '/api/storefronts/CATHOLIC-CHRISTIAN/catalog',
    '/api/storefronts/catholic%2Dchristian/catalog',
    '/api/storefronts/catholic-christian/catalog?storefront=catholic-christian',
    '/api/storefronts/catholic-christian/catalog?storefront_key=CATHOLIC_CHRISTIAN',
    '/api/storefronts/catholic-christian/catalog?q=one&q=two',
    '/api/storefronts/catholic-christian/catalog?unknown=value',
    '/api/storefronts/catholic-christian/catalog?sort=constructor',
    '/api/storefronts/catholic-christian/catalog?availability=available',
    '/api/storefronts/catholic-christian/catalog?price_min=nope',
    '/api/storefronts/catholic-christian/catalog?price_min=6000&price_max=5000',
    '/api/storefronts/catholic-christian/catalog?price_max=100000001',
    '/api/storefronts/catholic-christian/catalog?page=0',
    '/api/storefronts/catholic-christian/catalog?page_size=49',
    '/api/storefronts/catholic-christian/catalog?order_version=-1',
    '/api/storefronts/catholic-christian/catalog?order_version=1.5',
    '/api/storefronts/catholic-christian/catalog?order_version=9007199254740992',
    `/api/storefronts/catholic-christian/catalog?q=${'q'.repeat(161)}`,
    `/api/storefronts/catholic-christian/catalog?category=${'c'.repeat(101)}`,
    '/api/storefronts/hebrew-jewish/catalog/shared-art-001%2Fextra'
  ]) {
    assert.equal((await catalog(DB, path)).response.status, 404, path);
  }
  assert.equal((await entrypoint.default.fetch(new Request(origin + '/catalog-media/hebrew-jewish/jewishphoto000001/display?storefront=catholic-christian'), environment(DB))).status, 404);

  await runMembershipTransitions(DB, sqlite, 'catholic-priced-0001', [
    ['unpublish', 'PUBLISHED', 'UNPUBLISHED', 'UNPUBLISH', null, null]
  ]);
  const catholicAfterHide = await catalog(DB, '/api/storefronts/catholic-christian/catalog?page_size=48');
  assert.equal(catholicAfterHide.response.status, 200);
  assert.equal(catholicAfterHide.body.order_version, reordered.order_version);
  assert.deepEqual(catholicAfterHide.body.items
    .filter((entry) => entry.id === 'shared-art-001' || entry.id === 'priced-art-001')
    .map((entry) => [entry.id, entry.store_position]), [
    ['shared-art-001', 2]
  ]);
  const jewishAfterCatholicHide = await catalog(DB, '/api/storefronts/hebrew-jewish/catalog?page_size=48');
  assert.equal(jewishAfterCatholicHide.body.order_version, scopedJewish.body.order_version);
  assert.deepEqual(jewishAfterCatholicHide.body.items.map((entry) => [entry.id, entry.store_position]), [
    ['shared-art-001', 1]
  ]);

  sqlite.exec('DROP TABLE catalog_storefront_membership_order');
  assert.equal((await catalog(DB, '/api/storefronts/catholic-christian/catalog')).response.status, 503);
  assert.equal((await catalog(DB, '/api/catalog')).response.status, 200);
});
