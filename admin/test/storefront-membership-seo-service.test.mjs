import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {executeStorefrontMembershipAuthoring} from '../src/storefront-membership-authoring-service.js';
import {getStorefrontCatalogPreview} from '../src/storefront-catalog-preview.js';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';
import {executeStorefrontMembershipSeo} from '../src/storefront-membership-seo-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql', '0002_private_image_objects.sql', '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql', '0005_listing_compliance.sql', '0006_ai_governance.sql',
  '0007_storefront_attribution.sql', '0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql', '0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql', '0012_storefront_membership_seo.sql'
];
const migrations = new Map(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = Object.freeze({subject: 'owner-subject-seo-tests', ownerSubject: 'owner-subject-seo-tests'});
const digest = (value) => createHash('sha256').update(value).digest('hex');

function openDatabase({includeSeo = true} = {}) {
  const sqlite = new DatabaseSync(':memory:');
  for (const [name, migration] of migrations) {
    if (includeSeo || name !== '0012_storefront_membership_seo.sql') sqlite.exec(migration);
  }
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
        try { sqlite.exec('ROLLBACK'); } catch {}
        throw error;
      }
    }
  };
  return {sqlite, DB};
}

function applySeoMigration(sqlite) {
  sqlite.exec(migrations.get('0012_storefront_membership_seo.sql'));
}

function seedPublishedArtwork(sqlite, suffix) {
  const artwork = `seo-artwork-${suffix}`;
  const revision = `seo-revision-${suffix}`;
  const asset = `seo-asset-${suffix}`;
  const revisionHash = digest(`revision:${suffix}`);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, `seo-stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,description,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,?,'{}',?,'seo-test')`).run(
    revision, artwork, `Title ${suffix}`, `Description ${suffix}`, revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(asset, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, asset, `Alt ${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  return {artwork, revision, asset, revisionHash};
}

async function createDraft(DB, fixture, suffix, overrides = {}) {
  return executeStorefrontMembershipAuthoring(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    action: 'CREATE',
    requestId: `seo-authoring-create-${suffix}`,
    artworkId: fixture.artwork,
    storefrontSlug: `seo-${suffix}`,
    publicTitle: `Public title ${suffix}`,
    publicDescription: `Public description ${suffix}`,
    taxonomyLabel: 'Devotional art',
    offeredForSale: false,
    locale: 'en-US',
    direction: 'ltr',
    media: [{
      mediaAssetId: fixture.asset,
      altText: `Alt ${suffix}`,
      locale: 'en-US',
      direction: 'ltr',
      sortOrder: 0,
      isPrimary: true
    }],
    ...overrides
  }, OWNER);
}

function seoInput(membership, suffix, overrides = {}) {
  return {
    storefrontKey: membership.storefront_key,
    membershipId: membership.membership_id,
    requestId: `seo-request-${suffix}`,
    expectedMembershipContentVersion: membership.content_version,
    expectedMembershipContentHash: membership.content_hash,
    expectedSeoVersion: null,
    expectedSeoHash: null,
    seoTitle: `Search title ${suffix}`,
    metaDescription: `Search description ${suffix}`,
    ...overrides
  };
}

function publicationInput(membership, fixture, action, expectedState, requestId, seo = null, extra = {}) {
  return {
    storefrontKey: membership.storefront_key,
    membershipId: membership.membership_id,
    action,
    expectedState,
    expectedContentVersion: membership.content_version,
    expectedContentHash: membership.content_hash,
    expectedSeoVersion: seo?.seo_version ?? null,
    expectedSeoHash: seo?.seo_hash ?? null,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash,
    requestId,
    ...extra
  };
}

async function advancePreSeo(DB, membership, fixture, through, suffix) {
  await executeStorefrontPublicationCommand(DB, publicationInput(
    membership, fixture, 'SUBMIT_REVIEW', 'DRAFT', `seo-legacy-submit-${suffix}`
  ), OWNER);
  if (through === 'CONTENT_REVIEW') return;
  await executeStorefrontPublicationCommand(DB, publicationInput(
    membership, fixture, 'APPROVE', 'CONTENT_REVIEW', `seo-legacy-approve-${suffix}`, null, {
      note: 'Historical reviewer approved the exact membership.',
      approvalRef: `seo-legacy-approval-${suffix}`
    }
  ), OWNER);
  if (through === 'APPROVED') return;
  await executeStorefrontPublicationCommand(DB, publicationInput(
    membership, fixture, 'CATALOG_APPROVE', 'APPROVED', `seo-legacy-catalog-${suffix}`
  ), OWNER);
}

test('owner creates and updates immutable exact-store SEO with idempotent replay', async () => {
  const {sqlite, DB} = openDatabase();
  await reconcileStorefrontSeoBaselines(DB);
  const fixture = seedPublishedArtwork(sqlite, 'basic');
  const draft = await createDraft(DB, fixture, 'basic');
  const create = seoInput(draft, 'basic');
  const first = await executeStorefrontMembershipSeo(DB, create, OWNER);
  assert.equal(first.seo_version, 1);
  assert.equal(first.idempotent, false);
  assert.equal(first.seo_hash.length, 64);
  const second = await executeStorefrontMembershipSeo(DB, {
    ...create,
    requestId: 'seo-request-basic-update',
    expectedSeoVersion: first.seo_version,
    expectedSeoHash: first.seo_hash,
    seoTitle: 'Updated exact SEO title',
    note: 'Owner corrected the search title.'
  }, OWNER);
  assert.equal(second.seo_version, 2);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_versions').get().n, 2);
  assert.equal(sqlite.prepare('SELECT seo_version FROM catalog_membership_seo_heads').get().seo_version, 2);
  const replay = await executeStorefrontMembershipSeo(DB, create, OWNER);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.seo_version, 1);
  await assert.rejects(
    () => executeStorefrontMembershipSeo(DB, {...create, seoTitle: 'Changed reuse'}, OWNER),
    (error) => error.status === 409
  );
  assert.throws(() => sqlite.prepare('UPDATE catalog_membership_seo_versions SET seo_title=?').run('forged'), /IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM catalog_membership_seo_events').run(), /IMMUTABLE/);
});

test('membership authoring update can explicitly create a new SEO version for the new content', async () => {
  const {sqlite, DB} = openDatabase();
  await reconcileStorefrontSeoBaselines(DB);
  const fixture = seedPublishedArtwork(sqlite, 'carry');
  const draft = await createDraft(DB, fixture, 'carry');
  const before = await executeStorefrontMembershipSeo(DB, seoInput(draft, 'carry-before'), OWNER);
  const updated = await executeStorefrontMembershipAuthoring(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    action: 'UPDATE',
    requestId: 'seo-authoring-update-carry',
    membershipId: draft.membership_id,
    expectedContentVersion: draft.content_version,
    expectedContentHash: draft.content_hash,
    storefrontSlug: 'seo-carry',
    publicTitle: 'Updated public title carry',
    publicDescription: 'Updated public description carry',
    taxonomyLabel: 'Devotional art',
    offeredForSale: false,
    locale: 'en-US',
    direction: 'ltr',
    media: [{
      mediaAssetId: fixture.asset, altText: 'Alt carry', locale: 'en-US', direction: 'ltr',
      sortOrder: 0, isPrimary: true
    }]
  }, OWNER);
  const after = await executeStorefrontMembershipSeo(DB, seoInput(updated, 'carry-after'), OWNER);
  assert.equal(before.seo_version, 1);
  assert.equal(after.seo_version, 2);
  const head = sqlite.prepare(`SELECT membership_content_version,membership_content_hash,seo_version
    FROM catalog_membership_seo_heads WHERE membership_id=?`).get(draft.membership_id);
  assert.deepEqual({...head}, {
    membership_content_version: updated.content_version,
    membership_content_hash: updated.content_hash,
    seo_version: 2
  });
  const event = sqlite.prepare(`SELECT from_membership_content_version,from_membership_content_hash,
      from_seo_version,to_seo_version FROM catalog_membership_seo_events
    WHERE to_seo_version=2`).get();
  assert.equal(event.from_membership_content_version, draft.content_version);
  assert.equal(event.from_membership_content_hash, draft.content_hash);
  assert.equal(event.from_seo_version, 1);
  assert.equal(event.to_seo_version, 2);
  const submitted = await executeStorefrontPublicationCommand(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: updated.membership_id,
    action: 'SUBMIT_REVIEW',
    expectedState: 'DRAFT',
    expectedContentVersion: updated.content_version,
    expectedContentHash: updated.content_hash,
    expectedSeoVersion: after.seo_version,
    expectedSeoHash: after.seo_hash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash,
    requestId: 'seo-publication-submit-carry'
  }, OWNER);
  assert.equal(submitted.to_state, 'CONTENT_REVIEW');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?')
    .get(updated.membership_id).publication_state, 'CONTENT_REVIEW');
  const publicationBase = {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: updated.membership_id,
    expectedContentVersion: updated.content_version,
    expectedContentHash: updated.content_hash,
    expectedSeoVersion: after.seo_version,
    expectedSeoHash: after.seo_hash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash
  };
  await executeStorefrontPublicationCommand(DB, {
    ...publicationBase,
    action: 'APPROVE',
    expectedState: 'CONTENT_REVIEW',
    requestId: 'seo-publication-approve-carry',
    note: 'Content reviewer approved the exact SEO projection.',
    approvalRef: 'seo-review-approval-carry'
  }, OWNER);
  await executeStorefrontPublicationCommand(DB, {
    ...publicationBase,
    action: 'CATALOG_APPROVE',
    expectedState: 'APPROVED',
    requestId: 'seo-publication-catalog-carry'
  }, OWNER);
  const binding = sqlite.prepare(`SELECT seo_version,seo_hash,binding_kind,approval_command_id
    FROM catalog_membership_seo_bindings WHERE membership_id=?`).get(updated.membership_id);
  assert.deepEqual({...binding}, {
    seo_version: after.seo_version,
    seo_hash: after.seo_hash,
    binding_kind: 'REVIEWED',
    approval_command_id: 'seo-publication-catalog-carry'
  });
  const published = await executeStorefrontPublicationCommand(DB, {
    ...publicationBase,
    action: 'PUBLISH',
    expectedState: 'CATALOG_APPROVED',
    requestId: 'seo-publication-publish-carry'
  }, OWNER);
  assert.equal(published.to_state, 'PUBLISHED');
});

test('legacy draft SEO must be owner-authored before a new positive review chain', async () => {
  const {sqlite, DB} = openDatabase({includeSeo: false});
  const fixture = seedPublishedArtwork(sqlite, 'legacy-draft-policy');
  const draft = await createDraft(DB, fixture, 'legacy-draft-policy');
  applySeoMigration(sqlite);
  await reconcileStorefrontSeoBaselines(DB);
  const baseline = sqlite.prepare(`SELECT seo_version,seo_hash,source_kind
    FROM catalog_membership_seo_versions WHERE membership_id=?`).get(draft.membership_id);
  assert.equal(baseline.source_kind, 'LEGACY_BASELINE');
  const initialPreview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const initialItem = initialPreview.items.find((item) => item.seo_context?.membership_id === draft.membership_id);
  assert.ok(initialItem);
  assert.equal(initialItem.command_context.expected_seo_version, null);
  assert.equal(initialItem.command_context.expected_seo_hash, null);
  assert.equal(initialItem.seo_context.expected_seo_version, 1);
  assert.equal(initialItem.seo_context.expected_seo_hash, baseline.seo_hash);
  assert.deepEqual(initialItem.seo_readiness, {
    editable: true,
    ready: true,
    ready_for_review: false,
    bound: false,
    matches_membership_content: true
  });
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, publicationInput(
      draft, fixture, 'SUBMIT_REVIEW', 'DRAFT', 'seo-legacy-draft-blocked-submit', baseline
    ), OWNER),
    (error) => error.status === 422
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?')
    .get(draft.membership_id).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_seo_contexts').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands').get().n, 0);
  const ownerSeo = await executeStorefrontMembershipSeo(DB, seoInput(draft, 'legacy-draft-policy-owner', {
    expectedSeoVersion: baseline.seo_version,
    expectedSeoHash: baseline.seo_hash,
    seoTitle: 'Owner-authored legacy draft title'
  }), OWNER);
  assert.equal(ownerSeo.seo_version, 2);
  const readyPreview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const readyItem = readyPreview.items.find((item) => item.seo_context?.membership_id === draft.membership_id);
  assert.equal(readyItem.command_context.expected_seo_version, ownerSeo.seo_version);
  assert.equal(readyItem.command_context.expected_seo_hash, ownerSeo.seo_hash);
  assert.equal(readyItem.seo_readiness.ready_for_review, true);
  await executeStorefrontPublicationCommand(DB, publicationInput(
    draft, fixture, 'SUBMIT_REVIEW', 'DRAFT', 'seo-owner-chain-submit', ownerSeo
  ), OWNER);
  await executeStorefrontPublicationCommand(DB, publicationInput(
    draft, fixture, 'APPROVE', 'CONTENT_REVIEW', 'seo-owner-chain-approve', ownerSeo, {
      note: 'Reviewer approved the owner-authored storefront SEO.',
      approvalRef: 'seo-owner-chain-approval'
    }
  ), OWNER);
  await executeStorefrontPublicationCommand(DB, publicationInput(
    draft, fixture, 'CATALOG_APPROVE', 'APPROVED', 'seo-owner-chain-catalog', ownerSeo
  ), OWNER);
  const published = await executeStorefrontPublicationCommand(DB, publicationInput(
    draft, fixture, 'PUBLISH', 'CATALOG_APPROVED', 'seo-owner-chain-publish', ownerSeo
  ), OWNER);
  assert.equal(published.to_state, 'PUBLISHED');
});

test('pre-cutover review states block impossible legacy positives while negative review remains safe', async () => {
  const {sqlite, DB} = openDatabase({includeSeo: false});
  const fixture = seedPublishedArtwork(sqlite, 'legacy-review-policy');
  const membership = await createDraft(DB, fixture, 'legacy-review-policy');
  await advancePreSeo(DB, membership, fixture, 'CONTENT_REVIEW', 'review-policy');
  applySeoMigration(sqlite);
  await reconcileStorefrontSeoBaselines(DB);
  const baseline = sqlite.prepare(`SELECT seo_version,seo_hash,source_kind
    FROM catalog_membership_seo_versions WHERE membership_id=?`).get(membership.membership_id);
  const preview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const item = preview.items.find((candidate) => candidate.command_context?.membership_id === membership.membership_id);
  assert.ok(item);
  assert.equal(item.publication_state, 'CONTENT_REVIEW');
  assert.equal(item.command_context.expected_seo_version, null);
  assert.equal(item.command_context.expected_seo_hash, null);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, publicationInput(
      membership, fixture, 'APPROVE', 'CONTENT_REVIEW', 'seo-legacy-review-blocked-approve', baseline, {
        note: 'This baseline must not silently become reviewed.',
        approvalRef: 'seo-legacy-review-blocked'
      }
    ), OWNER),
    (error) => error.status === 422
  );
  const changed = await executeStorefrontPublicationCommand(DB, publicationInput(
    membership, fixture, 'CHANGES_REQUIRED', 'CONTENT_REVIEW', 'seo-legacy-review-changes', null, {
      note: 'Owner-authored storefront SEO is required.'
    }
  ), OWNER);
  assert.equal(changed.to_state, 'CHANGES_REQUIRED');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?')
    .get(membership.membership_id).publication_state, 'CHANGES_REQUIRED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_seo_contexts').get().n, 0);
});

test('legacy grandfathering is exact: APPROVED stays private, CATALOG_APPROVED may publish, and safety paths remain', async () => {
  const {sqlite, DB} = openDatabase({includeSeo: false});
  const approvedFixture = seedPublishedArtwork(sqlite, 'legacy-approved-policy');
  const approved = await createDraft(DB, approvedFixture, 'legacy-approved-policy');
  await advancePreSeo(DB, approved, approvedFixture, 'APPROVED', 'approved-policy');
  const catalogFixture = seedPublishedArtwork(sqlite, 'legacy-catalog-policy');
  const catalog = await createDraft(DB, catalogFixture, 'legacy-catalog-policy');
  await advancePreSeo(DB, catalog, catalogFixture, 'CATALOG_APPROVED', 'catalog-policy');
  applySeoMigration(sqlite);
  const report = await reconcileStorefrontSeoBaselines(DB);
  assert.equal(report.inserted_bindings, 1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_bindings WHERE membership_id=?')
    .get(approved.membership_id).n, 0);
  const catalogBaseline = sqlite.prepare(`SELECT v.seo_version,v.seo_hash,v.source_kind,b.binding_kind,b.provenance
    FROM catalog_membership_seo_versions v
    JOIN catalog_membership_seo_bindings b ON b.membership_id=v.membership_id
      AND b.seo_version=v.seo_version AND b.seo_hash=v.seo_hash
    WHERE v.membership_id=?`).get(catalog.membership_id);
  assert.deepEqual({
    source: catalogBaseline.source_kind,
    binding: catalogBaseline.binding_kind,
    provenance: catalogBaseline.provenance
  }, {
    source: 'LEGACY_BASELINE',
    binding: 'LEGACY_BASELINE',
    provenance: 'legacy-seo-baseline-v1'
  });
  const approvedBaseline = sqlite.prepare(`SELECT seo_version,seo_hash
    FROM catalog_membership_seo_versions WHERE membership_id=?`).get(approved.membership_id);
  const preview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const approvedItem = preview.items.find((item) => item.command_context?.membership_id === approved.membership_id);
  const catalogItem = preview.items.find((item) => item.command_context?.membership_id === catalog.membership_id);
  assert.equal(approvedItem.command_context.expected_seo_version, null);
  assert.equal(approvedItem.command_context.expected_seo_hash, null);
  assert.equal(catalogItem.command_context.expected_seo_version, catalogBaseline.seo_version);
  assert.equal(catalogItem.command_context.expected_seo_hash, catalogBaseline.seo_hash);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, publicationInput(
      approved, approvedFixture, 'CATALOG_APPROVE', 'APPROVED', 'seo-legacy-approved-blocked', approvedBaseline
    ), OWNER),
    (error) => error.status === 422
  );
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_transition_seo_contexts(
      command_id,request_hash,membership_id,storefront_id,action,
      membership_content_version,membership_content_hash,seo_version,seo_hash,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,unixepoch())`).run(
    'seo-direct-cross-store-context', 'a'.repeat(64), catalog.membership_id, HEBREW_STOREFRONT_ID,
    'PUBLISH', catalog.content_version, catalog.content_hash,
    catalogBaseline.seo_version, catalogBaseline.seo_hash
  ), /MEMBERSHIP_TRANSITION_SEO_CONTEXT_INVALID/);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, publicationInput(
      catalog, catalogFixture, 'PUBLISH', 'CATALOG_APPROVED', 'seo-legacy-catalog-stale', {
        seo_version: catalogBaseline.seo_version,
        seo_hash: 'f'.repeat(64)
      }
    ), OWNER),
    (error) => error.status === 409
  );
  const published = await executeStorefrontPublicationCommand(DB, publicationInput(
    catalog, catalogFixture, 'PUBLISH', 'CATALOG_APPROVED', 'seo-legacy-catalog-publish', catalogBaseline
  ), OWNER);
  assert.equal(published.to_state, 'PUBLISHED');
  const unpublished = await executeStorefrontPublicationCommand(DB, publicationInput(
    catalog, catalogFixture, 'UNPUBLISH', 'PUBLISHED', 'seo-legacy-catalog-unpublish'
  ), OWNER);
  assert.equal(unpublished.to_state, 'UNPUBLISHED');
  const archived = await executeStorefrontMembershipLifecycle(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: approved.membership_id,
    action: 'ARCHIVE',
    expectedState: 'APPROVED',
    expectedContentVersion: approved.content_version,
    expectedContentHash: approved.content_hash,
    requestId: 'seo-legacy-approved-archive',
    note: 'Archive the blocked historical approval safely.'
  }, OWNER);
  assert.equal(archived.to_state, 'ARCHIVED');
});

test('authorization, storefront isolation, Unicode bounds, and unsafe text fail closed', async () => {
  const {sqlite, DB} = openDatabase();
  await reconcileStorefrontSeoBaselines(DB);
  const fixture = seedPublishedArtwork(sqlite, 'bounds');
  const draft = await createDraft(DB, fixture, 'bounds');
  const base = seoInput(draft, 'bounds');
  await assert.rejects(
    () => executeStorefrontMembershipSeo(DB, {...base, storefrontKey: 'HEBREW_JEWISH'}, OWNER),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => executeStorefrontMembershipSeo(DB, base, {
      subject: 'ungranted-editor-subject', ownerSubject: OWNER.ownerSubject
    }),
    (error) => error.status === 403
  );
  for (const [field, value] of [
    ['seoTitle', ''], ['seoTitle', 'a'.repeat(161)], ['seoTitle', `unsafe\u200btitle`],
    ['metaDescription', 'd'.repeat(321)], ['metaDescription', `unsafe\ufeffdescription`]
  ]) {
    await assert.rejects(
      () => executeStorefrontMembershipSeo(DB, {...base, requestId: `seo-invalid-${field}-${value.length}`, [field]: value}, OWNER),
      (error) => error.status === 400 && typeof Object.values(error.details?.fields ?? {})[0] === 'string'
    );
  }
  const hebrew = await executeStorefrontMembershipSeo(DB, {
    ...base,
    requestId: 'seo-request-hebrew-combining',
    seoTitle: 'שָׁלוֹם ייִדיש',
    metaDescription: 'תיאור עם סימני ניקוד'
  }, OWNER);
  assert.equal(hebrew.seo_version, 1);
  assert.equal(sqlite.prepare('SELECT seo_title FROM catalog_membership_seo_versions').get().seo_title, 'שָׁלוֹם ייִדיש');
});

test('baseline candidate capture is one-time and forced 0012 reapply restores final guards', async () => {
  const {sqlite, DB} = openDatabase();
  const firstArtwork = seedPublishedArtwork(sqlite, 'legacy-first');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',0,'en-US','ltr',NULL,1,?)`).run(
    'seo-legacy-member-first', firstArtwork.artwork, CATHOLIC_STOREFRONT_ID, 'legacy-first',
    'Legacy first', 'Legacy first description', digest('legacy-first-content')
  );
  const report = await reconcileStorefrontSeoBaselines(DB);
  assert.equal(report.captured, true);
  assert.equal(report.candidate_count, 1);
  const secondArtwork = seedPublishedArtwork(sqlite, 'later');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',0,'en-US','ltr',NULL,1,?)`).run(
    'seo-later-member-only', secondArtwork.artwork, CATHOLIC_STOREFRONT_ID, 'later-only',
    'Later only', 'Later membership is not a baseline candidate.', digest('later-only-content')
  );
  sqlite.exec(migrations.get('0009_storefront_membership_authoring.sql'));
  sqlite.exec(migrations.get('0012_storefront_membership_seo.sql'));
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_backfill_candidates').get().n, 1);
  assert.match(
    sqlite.prepare("SELECT sql FROM sqlite_schema WHERE type='trigger' AND name='catalog_membership_transition_apply'").get().sql,
    /catalog_membership_seo_bindings/
  );
  assert.ok(sqlite.prepare("SELECT 1 FROM sqlite_schema WHERE type='trigger' AND name='catalog_membership_transition_seo_required'").get());
  const again = await reconcileStorefrontSeoBaselines(DB);
  assert.equal(again.captured, false);
  assert.equal(again.candidate_count, 1);
});

test('legacy baseline preserves independent store copy and binds only an exact historical publication', async () => {
  const {sqlite, DB} = openDatabase();
  const catholicArtwork = seedPublishedArtwork(sqlite, 'baseline-catholic');
  const hebrewArtwork = seedPublishedArtwork(sqlite, 'baseline-hebrew');
  const catholicHash = digest('baseline-catholic-content');
  const hebrewHash = digest('baseline-hebrew-content');
  sqlite.prepare('UPDATE catalog_artworks SET stable_id=? WHERE id=?').run('art-001', catholicArtwork.artwork);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','PUBLISHED',0,'en-US','ltr',?,1,?)`).run(
    'seo-baseline-catholic', catholicArtwork.artwork, CATHOLIC_STOREFRONT_ID, 'baseline-catholic',
    'Catholic baseline title', 'Catholic baseline description', 'legacy-catholic-baseline-v1', catholicHash
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'אמנות יהודית','DRAFT',0,'yi','rtl',NULL,1,?)`).run(
    'seo-baseline-hebrew', hebrewArtwork.artwork, HEBREW_STOREFRONT_ID, 'baseline-hebrew',
    'ייִדישער באַזע־טיטל', 'א באַזונדערע ייִדישע באַשרײַבונג', hebrewHash
  );
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    catholicArtwork.artwork,
    JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: catholicHash})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,1,?,NULL,unixepoch())`).run(
    'seo-baseline-catholic', CATHOLIC_STOREFRONT_ID,
    catholicArtwork.revision, catholicArtwork.revisionHash, catholicHash
  );
  const report = await reconcileStorefrontSeoBaselines(DB);
  assert.deepEqual({
    candidates: report.candidate_count,
    versions: report.inserted_versions,
    heads: report.inserted_heads,
    bindings: report.inserted_bindings
  }, {candidates: 2, versions: 2, heads: 2, bindings: 1});
  const versions = sqlite.prepare(`SELECT storefront_id,seo_title,meta_description,locale,direction
    FROM catalog_membership_seo_versions ORDER BY storefront_id`).all();
  assert.deepEqual(versions.map((row) => row.seo_title), [
    'Catholic baseline title', 'ייִדישער באַזע־טיטל'
  ]);
  assert.deepEqual(versions.map((row) => row.locale), ['en-US', 'yi']);
  assert.deepEqual(versions.map((row) => row.direction), ['ltr', 'rtl']);
  const binding = sqlite.prepare('SELECT * FROM catalog_membership_seo_bindings').get();
  assert.equal(binding.membership_id, 'seo-baseline-catholic');
  assert.equal(binding.binding_kind, 'LEGACY_BASELINE');
  assert.equal(binding.provenance, 'legacy-seo-baseline-v1');
  const replay = await reconcileStorefrontSeoBaselines(DB);
  assert.equal(replay.inserted_versions, 0);
  assert.equal(replay.inserted_heads, 0);
  assert.equal(replay.inserted_bindings, 0);
});

test('unsafe legacy metadata is captured for audit but fails closed before baseline projection', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublishedArtwork(sqlite, 'unsafe-baseline');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',0,'en-US','ltr',NULL,1,?)`).run(
    'seo-unsafe-baseline', fixture.artwork, CATHOLIC_STOREFRONT_ID, 'unsafe-baseline',
    'Unsafe\u200btitle', 'Description', digest('unsafe-baseline-content')
  );
  await assert.rejects(
    () => reconcileStorefrontSeoBaselines(DB),
    (error) => error.status === 400 && typeof error.details?.fields?.seo_title === 'string'
  );
  assert.equal(sqlite.prepare(`SELECT candidates_captured FROM catalog_membership_seo_migration_state
    WHERE id='storefront-membership-seo-v1'`).get().candidates_captured, 1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_versions').get().n, 0);
});

test('database text guards reject unsafe direct command and version rows', async () => {
  const {sqlite, DB} = openDatabase();
  await reconcileStorefrontSeoBaselines(DB);
  const fixture = seedPublishedArtwork(sqlite, 'sql-guard');
  const draft = await createDraft(DB, fixture, 'sql-guard');
  const hash = digest('sql-guard');
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_seo_commands(
      id,request_hash,membership_id,storefront_id,action,
      expected_membership_content_version,expected_membership_content_hash,
      expected_seo_version,expected_seo_hash,
      prior_head_membership_content_version,prior_head_membership_content_hash,
      prior_head_seo_version,prior_head_seo_hash,target_seo_version,target_seo_hash,
      seo_title,meta_description,locale,direction,actor_subject,note,created_at
    ) VALUES(?,?,?,?,? ,?,?, NULL,NULL,NULL,NULL,NULL,NULL,1,?, ?,?,'en-US','ltr',?,NULL,unixepoch())`).run(
    'seo-sql-guard-command', digest('request'), draft.membership_id, CATHOLIC_STOREFRONT_ID,
    'CREATE', draft.content_version, draft.content_hash, hash, 'unsafe\u200btitle', '', OWNER.subject
  ), /UNSAFE_TEXT/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_commands').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_seo_versions').get().n, 0);
  assert.equal(HEBREW_STOREFRONT_ID.endsWith('2'), true);
});
