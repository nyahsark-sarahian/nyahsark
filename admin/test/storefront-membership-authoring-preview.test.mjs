import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  getStorefrontCatalogPreview,
  previewAuthoringContext
} from '../src/storefront-catalog-preview.js';
import {executeStorefrontMembershipAuthoring} from '../src/storefront-membership-authoring-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql', '0002_private_image_objects.sql', '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql', '0005_listing_compliance.sql', '0006_ai_governance.sql',
  '0007_storefront_attribution.sql', '0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];
const migrations = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const OWNER = Object.freeze({subject: 'owner-preview-authoring', ownerSubject: 'owner-preview-authoring'});
const digest = (value) => createHash('sha256').update(value).digest('hex');

function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of migrations) sqlite.exec(migration);
  sqlite.exec('PRAGMA foreign_keys=ON');
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid)}};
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
          const results = [];
          for (const statement of statements) results.push(await statement.run());
          sqlite.exec('COMMIT');
          return results;
        } catch (error) {
          try { sqlite.exec('ROLLBACK'); } catch {}
          throw error;
        }
      }
    }
  };
}

function seedPublished(sqlite, suffix, {assetCount = 3} = {}) {
  const artwork = `preview-author-art-${suffix}`;
  const revision = `preview-author-rev-${suffix}`;
  const revisionHash = digest(`preview-author-revision:${suffix}`);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, `preview-author-stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,description,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,?,'{}',?,'preview-author-test')`).run(
    revision, artwork, `Published ${suffix}`, `Published description ${suffix}`, revisionHash
  );
  const assets = [];
  for (let index = 0; index < assetCount; index += 1) {
    const asset = `preview-author-asset-${suffix}-${index}`;
    assets.push(asset);
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(asset, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
      VALUES(?,?,?,?,?)`).run(revision, asset, index, index === 0 ? 1 : 0, `Published ${suffix} ${index}`);
  }
  const pending = `preview-author-pending-${suffix}`;
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','temporary')`).run(pending, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,?,?,?)`).run(revision, pending, assetCount, 0, `Pending ${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  return {artwork, revision, revisionHash, assets, pending};
}

function createInput(fixture, suffix, overrides = {}) {
  return {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    action: 'CREATE',
    requestId: `preview-author-request-${suffix}`,
    artworkId: fixture.artwork,
    storefrontSlug: `preview-author-${suffix}`,
    publicTitle: `Preview author ${suffix}`,
    publicDescription: `Public description ${suffix}`,
    taxonomyLabel: 'Devotional art',
    offeredForSale: false,
    locale: 'en-US',
    direction: 'ltr',
    media: [fixture.assets[0], fixture.assets[2]].map((asset, index) => ({
      mediaAssetId: asset,
      altText: `Membership ${suffix} ${index}`,
      locale: 'en-US',
      direction: 'ltr',
      sortOrder: index,
      isPrimary: index === 0
    })),
    ...overrides
  };
}

async function transition(DB, fixture, membership, action, expectedState, suffix, extra = {}) {
  return executeStorefrontPublicationCommand(DB, {
    storefrontKey: membership.storefront_key,
    membershipId: membership.membership_id,
    action,
    expectedState,
    expectedContentVersion: membership.content_version,
    expectedContentHash: membership.content_hash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash,
    requestId: `preview-publication-${suffix}`,
    ...extra
  }, OWNER);
}

test('authoring context is exact and fails closed outside editable unbound current-revision state', () => {
  const valid = {
    id: 'preview-membership-valid',
    publication_state: 'DRAFT',
    content_version: 2,
    content_hash: 'a'.repeat(64),
    published_revision_id: 'preview-revision-valid',
    artwork_revision_hash: 'b'.repeat(64),
    archived_at: null,
    is_bound: 0
  };
  assert.deepEqual(previewAuthoringContext(valid), {
    membership_id: valid.id,
    expected_content_version: 2,
    expected_content_hash: valid.content_hash
  });
  assert.deepEqual(Object.keys(previewAuthoringContext(valid)), [
    'membership_id', 'expected_content_version', 'expected_content_hash'
  ]);
  assert.ok(previewAuthoringContext({...valid, publication_state: 'CHANGES_REQUIRED'}));
  for (const [name, row] of [
    ['bound', {...valid, is_bound: 1}],
    ['review state', {...valid, publication_state: 'CONTENT_REVIEW'}],
    ['archived', {...valid, archived_at: 1}],
    ['missing head', {...valid, published_revision_id: null}],
    ['missing revision', {...valid, artwork_revision_hash: null}],
    ['invalid id', {...valid, id: 'bad id'}],
    ['invalid version', {...valid, content_version: '2'}],
    ['invalid hash', {...valid, content_hash: 'a'.repeat(63)}]
  ]) assert.equal(previewAuthoringContext(row), null, name);
});

test('owner preview exposes exact draft media and current ready options without leaking approval authority', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'editable');
  const input = createInput(fixture, 'editable');
  const created = await executeStorefrontMembershipAuthoring(DB, input, OWNER);

  const preview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const item = preview.items.find((candidate) => candidate.stable_id === 'preview-author-stable-editable');
  assert.ok(item);
  assert.deepEqual(item.authoring_context, {
    membership_id: created.membership_id,
    expected_content_version: created.content_version,
    expected_content_hash: created.content_hash
  });
  assert.deepEqual(item.media.map((media) => media.asset_id), [fixture.assets[0], fixture.assets[2]]);
  assert.ok(item.media.every((media) => media.approval_present === false));
  assert.deepEqual(item.available_media.map((media) => media.asset_id), fixture.assets);
  assert.equal(item.available_media.some((media) => media.asset_id === fixture.pending), false);
  assert.deepEqual(Object.keys(item.available_media[0]), [
    'asset_id', 'alt', 'position', 'is_primary', 'locale', 'direction', 'display_url'
  ]);
  assert.equal(item.available_media[0].locale, 'en-US');
  assert.equal(item.available_media[0].direction, 'ltr');
  assert.equal(item.available_media[0].display_url, `/api/admin/media/${fixture.assets[0]}/display`);
  const serialized = JSON.stringify(item);
  for (const forbidden of ['approval_ref', 'actor_subject', 'request_hash', 'object_key', 'sql']) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
  assert.equal(serialized.includes('preview-author-request-editable'), false);

  const hebrew = await getStorefrontCatalogPreview(DB, 'HEBREW_JEWISH');
  assert.equal(hebrew.items.some((candidate) => candidate.stable_id === item.stable_id), false);
});

test('bound, noneditable, missing-head, and wrong-store records expose no authoring context or options', async () => {
  const {sqlite, DB} = openDatabase();
  const boundFixture = seedPublished(sqlite, 'bound', {assetCount: 3});
  const bound = await executeStorefrontMembershipAuthoring(DB, createInput(boundFixture, 'bound'), OWNER);
  await transition(DB, boundFixture, bound, 'SUBMIT_REVIEW', 'DRAFT', 'bound-submit');
  await transition(DB, boundFixture, bound, 'APPROVE', 'CONTENT_REVIEW', 'bound-approve', {
    note: 'Exact membership content and media were reviewed.',
    approvalRef: 'preview-bound-approval'
  });

  const changesFixture = seedPublished(sqlite, 'changes', {assetCount: 3});
  const changes = await executeStorefrontMembershipAuthoring(DB, createInput(changesFixture, 'changes'), OWNER);
  await transition(DB, changesFixture, changes, 'SUBMIT_REVIEW', 'DRAFT', 'changes-submit');
  await transition(DB, changesFixture, changes, 'CHANGES_REQUIRED', 'CONTENT_REVIEW', 'changes-return', {
    note: 'Please revise the public description before approval.'
  });

  const missingArtwork = 'preview-missing-head-artwork';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(missingArtwork, 'preview-missing-head-stable');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES('preview-missing-head-member',?,
      (SELECT id FROM commerce_storefronts WHERE storefront_key='CATHOLIC_CHRISTIAN'),
      'preview-missing-head','Missing head','Missing head description',NULL,
      'DRAFT',0,'en','ltr',NULL,1,?)`).run(missingArtwork, 'c'.repeat(64));

  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES('preview-hebrew-only-member',?,?,
      'preview-hebrew-only','Hebrew only','Hebrew-only description',NULL,
      'DRAFT',0,'yi','rtl',NULL,1,?)`).run(boundFixture.artwork, HEBREW_STOREFRONT_ID, 'd'.repeat(64));

  const catholic = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const boundItem = catholic.items.find((item) => item.stable_id === 'preview-author-stable-bound');
  assert.equal(boundItem.publication_state, 'APPROVED');
  assert.equal(boundItem.authoring_context, null);
  assert.deepEqual(boundItem.available_media, []);
  assert.ok(boundItem.media.every((media) => media.approval_present === true));

  const changesItem = catholic.items.find((item) => item.stable_id === 'preview-author-stable-changes');
  assert.equal(changesItem.publication_state, 'CHANGES_REQUIRED');
  assert.ok(changesItem.authoring_context);
  assert.deepEqual(changesItem.available_media.map((media) => media.asset_id), changesFixture.assets);

  const missing = catholic.items.find((item) => item.stable_id === 'preview-missing-head-stable');
  assert.equal(missing.authoring_context, null);
  assert.deepEqual(missing.available_media, []);

  assert.equal(catholic.items.some((item) => item.storefront_slug === 'preview-hebrew-only'), false);
  const hebrew = await getStorefrontCatalogPreview(DB, 'HEBREW_JEWISH');
  assert.deepEqual(hebrew.items.map((item) => item.storefront_slug), ['preview-hebrew-only']);
  assert.ok(hebrew.items[0].authoring_context);
  assert.deepEqual(hebrew.items[0].available_media.map((media) => media.asset_id), boundFixture.assets);
});
