import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  getManagedMedia,
  getNonPublicLegacyArtwork,
  getPublicArtwork,
  listNonPublicLegacyCatalog,
  listPublicCatalog
} from '../src/catalog.js';
import {backfillCatholicPublicationBindings} from '../src/storefront-backfill.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';

const migrationNames = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql'
];
const migrations = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const seoMigration = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');

function hash(label, fill = 'x') {
  return label.padEnd(64, fill).slice(0, 64);
}

function database(through = 8) {
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of migrations.slice(0, through)) sqlite.exec(migration);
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
      },
      async exec(sql) { sqlite.exec(sql); return {count: 0}; }
    }
  };
}

async function enableSeo(sqlite, DB) {
  sqlite.exec(seoMigration);
  await reconcileStorefrontSeoBaselines(DB);
}

function seedArtwork(sqlite, {suffix, stable, title, category}) {
  const artwork = `binding-artwork-${suffix}`;
  const revision = `binding-revision-${suffix}-1`;
  const asset = `binding-media-${suffix}`;
  const revisionHash = hash(`revision-${suffix}-1`, 'r');
  const snapshot = {
    title,
    description: `${title} revision description`,
    category,
    base_price_cents: null,
    width_eighths: null,
    height_eighths: null,
    offered_for_sale: false,
    photos: [],
    configurations: []
  };
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,source,title,description,category,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,'legacy_public',?,?,?,0,?,?,'binding-test')`).run(
    revision,
    artwork,
    title,
    snapshot.description,
    category,
    JSON.stringify(snapshot),
    revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
    VALUES(?,?,'legacy_public',?,'image/jpeg','ready')`).run(asset, artwork, `/${stable}.jpg`);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, asset, `${title} photo`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,NULL)').run(artwork);
  const position = Number(sqlite.prepare('SELECT count(*) AS n FROM catalog_store_order').get().n);
  sqlite.prepare('INSERT INTO catalog_store_order(artwork_id,position) VALUES(?,?)').run(artwork, position);
  return {artwork, revision, revisionHash, asset, stable, title, category};
}

function addRevision(sqlite, artwork, {suffix, title, category}) {
  const head = sqlite.prepare(`SELECT working_revision_id,working_version FROM catalog_artwork_heads WHERE artwork_id=?`).get(artwork.artwork);
  const revision = `binding-revision-${suffix}-2`;
  const revisionHash = hash(`revision-${suffix}-2`, 's');
  const snapshot = {
    title,
    description: `${title} revision description`,
    category,
    base_price_cents: null,
    width_eighths: null,
    height_eighths: null,
    offered_for_sale: false,
    photos: [],
    configurations: []
  };
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,parent_revision_id,source,title,description,category,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,2,?,'admin',?,?,?,0,?,?,'binding-test')`).run(
    revision,
    artwork.artwork,
    head.working_revision_id,
    title,
    snapshot.description,
    category,
    JSON.stringify(snapshot),
    revisionHash
  );
  // Reusing the approved asset makes this a binding-gate assertion, not merely
  // a current-revision-photo assertion.
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, artwork.asset, `${title} photo`);
  sqlite.prepare(`UPDATE catalog_artwork_heads
    SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=?
    WHERE artwork_id=?`).run(revision, revision, revision, Number(head.working_version) + 1, artwork.artwork);
  return {revision, revisionHash};
}

function seedMembership(sqlite, artwork, {
  id,
  storefront = CATHOLIC_STOREFRONT_ID,
  slug = artwork.stable,
  title = artwork.title,
  category = artwork.category,
  state = 'DRAFT',
  approval = null,
  version = 1,
  contentHash = hash(`membership-${id}`, 'm')
}) {
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,?, ?,0,?,?,?)`).run(
    id,
    artwork.artwork,
    storefront,
    slug,
    title,
    `${title} membership description`,
    category,
    state,
    approval,
    version,
    contentHash
  );
  return {id, storefront, version, contentHash};
}

function approveMedia(sqlite, membership, artwork, suffix = membership.id) {
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref
    ) VALUES(?,?,?,?,0,1,'media-approved-v1')`).run(
    `binding-mm-${suffix}`,
    membership.id,
    artwork.asset,
    `${artwork.title} approved media`
  );
}

const workflowSteps = [
  ['submit', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW', null, null],
  ['approve', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', 'Membership content reviewed', 'reviewed-membership-v1'],
  ['catalog', 'APPROVED', 'CATALOG_APPROVED', 'CATALOG_APPROVE', null, null],
  ['publish', 'CATALOG_APPROVED', 'PUBLISHED', 'PUBLISH', null, null]
];

function transition(sqlite, membership, artwork, stepIndex) {
  const [step, expectedState, targetState, action, note, approvalRef] = workflowSteps[stepIndex];
  const current = sqlite.prepare(`SELECT h.published_revision_id,r.content_hash AS revision_hash
    FROM catalog_memberships m
    JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
    JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
    WHERE m.id=?`).get(membership.id);
  sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    `bind-${membership.id}-${step}`,
    hash(`${membership.id}-${step}`, step[0]),
    membership.id,
    membership.storefront,
    membership.version,
    membership.contentHash,
    expectedState,
    targetState,
    action,
    current.published_revision_id,
    current.revision_hash,
    'test:catalog-reviewer',
    note,
    approvalRef
  );
}

function publishReviewed(sqlite, membership, artwork) {
  for (let index = 0; index < workflowSteps.length; index += 1) transition(sqlite, membership, artwork, index);
}

function seedLegacyAudit(sqlite, artwork, membership) {
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(artwork.artwork, JSON.stringify({
    stable_id: artwork.stable,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    publication_state: 'PUBLISHED',
    content_hash: membership.contentHash
  }));
}

async function rejects404(read) {
  await assert.rejects(read, (error) => {
    assert.equal(error.status, 404);
    return true;
  });
}

async function rejects503(read) {
  await assert.rejects(read, (error) => {
    assert.equal(error.status, 503);
    assert.equal(error.message, 'Catalog temporarily unavailable');
    return true;
  });
}

function injectBoundMembershipCorruption(sqlite, sql, ...values) {
  sqlite.exec('DROP TRIGGER catalog_membership_bound_content_immutable');
  sqlite.prepare(sql).run(...values);
  sqlite.exec(migrations[7]);
}

test('bound verified legacy Catholic content is public while an unbound PUBLISHED membership fails closed', async () => {
  const {sqlite, DB} = database();
  const artwork = seedArtwork(sqlite, {
    suffix: 'legacy', stable: 'art-001', title: 'Bound Legacy Catholic', category: 'Legacy Catholic Category'
  });
  const membership = seedMembership(sqlite, artwork, {
    id: 'legacy-catholic-member',
    state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1',
    contentHash: 'l'.repeat(64)
  });
  approveMedia(sqlite, membership, artwork, 'legacy');
  seedLegacyAudit(sqlite, artwork, membership);

  await rejects503(() => listPublicCatalog(DB));
  await rejects503(() => getPublicArtwork(DB, artwork.stable));
  await rejects503(() => getManagedMedia(DB, artwork.asset, 'display', {publicOnly: true}));
  assert.equal((await listNonPublicLegacyCatalog(DB)).items.some((item) => item.id === artwork.stable), true);
  assert.equal((await getNonPublicLegacyArtwork(DB, artwork.stable)).id, artwork.stable);

  assert.deepEqual(await backfillCatholicPublicationBindings(DB), {inserted: 1, mismatched: [], mismatch_count: 0});
  await enableSeo(sqlite, DB);
  const listed = await listPublicCatalog(DB, {q: 'Bound Legacy Catholic', category: 'Legacy Catholic Category'});
  assert.deepEqual(listed.items.map((item) => item.id), [artwork.stable]);
  assert.equal((await getPublicArtwork(DB, artwork.stable)).title, 'Bound Legacy Catholic');
  assert.equal((await getManagedMedia(DB, artwork.asset, 'display', {publicOnly: true})).legacy_path, '/art-001.jpg');

  const missingWorkflow = database(7);
  await assert.rejects(() => listPublicCatalog(missingWorkflow.DB), (error) => {
    assert.equal(error.status, 503);
    assert.equal(error.message, 'Catalog temporarily unavailable');
    return true;
  });
});

test('wrong membership content hash or version is excluded from list, detail, category, search, sort, availability, and media', async () => {
  const {sqlite, DB} = database();
  const wrongHashArtwork = seedArtwork(sqlite, {
    suffix: 'wrong-hash', stable: 'wrong-hash-art', title: 'Wrong Hash Secret', category: 'Wrong Hash Category'
  });
  const wrongHashMembership = seedMembership(sqlite, wrongHashArtwork, {id: 'wrong-hash-member'});
  approveMedia(sqlite, wrongHashMembership, wrongHashArtwork, 'wrong-hash');
  publishReviewed(sqlite, wrongHashMembership, wrongHashArtwork);
  const wrongVersionArtwork = seedArtwork(sqlite, {
    suffix: 'wrong-version', stable: 'wrong-version-art', title: 'Wrong Version Secret', category: 'Wrong Version Category'
  });
  const wrongVersionMembership = seedMembership(sqlite, wrongVersionArtwork, {id: 'wrong-version-member'});
  approveMedia(sqlite, wrongVersionMembership, wrongVersionArtwork, 'wrong-version');
  publishReviewed(sqlite, wrongVersionMembership, wrongVersionArtwork);
  await enableSeo(sqlite, DB);
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_memberships SET content_hash=? WHERE id=?').run('z'.repeat(64), wrongHashMembership.id),
    /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
  );
  injectBoundMembershipCorruption(
    sqlite,
    'UPDATE catalog_memberships SET content_hash=? WHERE id=?',
    'z'.repeat(64),
    wrongHashMembership.id
  );
  assert.throws(
    () => sqlite.prepare(`UPDATE catalog_memberships
      SET public_title='Unreviewed restored content',content_hash=? WHERE id=?`).run(
      wrongHashMembership.contentHash,
      wrongHashMembership.id
    ),
    /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_memberships SET content_version=2 WHERE id=?').run(wrongVersionMembership.id),
    /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
  );
  injectBoundMembershipCorruption(
    sqlite,
    'UPDATE catalog_memberships SET content_version=2 WHERE id=?',
    wrongVersionMembership.id
  );

  for (const options of [
    {},
    {sort: 'price_desc'},
    {availability: 'display_only'},
    {q: 'Wrong Hash Secret'},
    {q: 'Wrong Version Secret'},
    {category: 'Wrong Hash Category'},
    {category: 'Wrong Version Category'}
  ]) {
    await rejects503(() => listPublicCatalog(DB, options));
  }
  await rejects503(() => getPublicArtwork(DB, wrongHashArtwork.stable));
  await rejects503(() => getPublicArtwork(DB, wrongVersionArtwork.stable));
  await rejects503(() => getManagedMedia(DB, wrongHashArtwork.asset, 'display', {publicOnly: true}));
  await rejects503(() => getManagedMedia(DB, wrongVersionArtwork.asset, 'display', {publicOnly: true}));
});

test('a later shared-artwork republish makes the stale Catholic binding disappear and startup reports rather than throws', async () => {
  const {sqlite, DB} = database();
  const artwork = seedArtwork(sqlite, {
    suffix: 'republish', stable: 'art-002', title: 'Original Bound Revision', category: 'Stale Binding Category'
  });
  const membership = seedMembership(sqlite, artwork, {
    id: 'republish-legacy-member',
    title: 'Stale Membership Secret',
    state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1',
    contentHash: 'p'.repeat(64)
  });
  approveMedia(sqlite, membership, artwork, 'republish');
  seedLegacyAudit(sqlite, artwork, membership);
  assert.equal((await backfillCatholicPublicationBindings(DB)).inserted, 1);
  await enableSeo(sqlite, DB);
  assert.equal((await listPublicCatalog(DB)).total, 1);

  const replacement = addRevision(sqlite, artwork, {
    suffix: 'republish', title: 'Replacement Shared Revision', category: 'Replacement Revision Category'
  });
  for (const options of [
    {},
    {sort: 'price_asc'},
    {availability: 'display_only'},
    {q: 'Stale Membership Secret'},
    {category: 'Stale Binding Category'}
  ]) {
    await rejects503(() => listPublicCatalog(DB, options));
  }
  await rejects503(() => getPublicArtwork(DB, artwork.stable));
  await rejects503(() => getManagedMedia(DB, artwork.asset, 'display', {publicOnly: true}));

  const report = await backfillCatholicPublicationBindings(DB);
  assert.equal(report.inserted, 0);
  assert.equal(report.mismatch_count, 1);
  assert.equal(report.mismatched[0].membership_id, membership.id);
  assert.equal(report.mismatched[0].bound_artwork_revision_id, artwork.revision);
  assert.equal(report.mismatched[0].expected_artwork_revision_id, replacement.revision);
  assert.equal(sqlite.prepare(`SELECT artwork_revision_id FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(membership.id).artwork_revision_id, artwork.revision);
});

test('only the newly reviewed Catholic version becomes public and a Hebrew binding for the same artwork never satisfies it', async () => {
  const {sqlite, DB} = database();
  const shared = seedArtwork(sqlite, {
    suffix: 'wrong-store', stable: 'same-art-wrong-store', title: 'Wrong Store Shared Art', category: 'Wrong Store Category'
  });
  const catholicUnbound = seedMembership(sqlite, shared, {
    id: 'same-art-catholic',
    title: 'Unbound Catholic Secret',
    state: 'UNPUBLISHED',
    contentHash: 'c'.repeat(64)
  });
  const hebrewBound = seedMembership(sqlite, shared, {
    id: 'same-art-hebrew',
    storefront: HEBREW_STOREFRONT_ID,
    slug: 'same-art-hebrew',
    title: 'Hebrew Bound Secret',
    category: 'Hebrew Bound Category',
    contentHash: 'h'.repeat(64)
  });
  approveMedia(sqlite, catholicUnbound, shared, 'same-catholic');
  approveMedia(sqlite, hebrewBound, shared, 'same-hebrew');
  publishReviewed(sqlite, hebrewBound, shared);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_revision_bindings
    WHERE membership_id=? AND storefront_id=?`).get(hebrewBound.id, HEBREW_STOREFRONT_ID).n, 1);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?')
    .get(catholicUnbound.id).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?')
    .get(catholicUnbound.id).n, 0);

  const reviewedArtwork = seedArtwork(sqlite, {
    suffix: 'reviewed-v2', stable: 'reviewed-version-two', title: 'Reviewed Version Two', category: 'Reviewed V2 Category'
  });
  const reviewedMembership = seedMembership(sqlite, reviewedArtwork, {
    id: 'reviewed-v2-member',
    version: 2,
    contentHash: 'v'.repeat(64)
  });
  approveMedia(sqlite, reviewedMembership, reviewedArtwork, 'reviewed-v2');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(reviewedMembership.id).n, 0);

  transition(sqlite, reviewedMembership, reviewedArtwork, 0);
  transition(sqlite, reviewedMembership, reviewedArtwork, 1);
  const binding = sqlite.prepare(`SELECT storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash
    FROM catalog_membership_revision_bindings WHERE membership_id=?`).get(reviewedMembership.id);
  assert.deepEqual({...binding}, {
    storefront_id: CATHOLIC_STOREFRONT_ID,
    artwork_revision_id: reviewedArtwork.revision,
    artwork_revision_hash: reviewedArtwork.revisionHash,
    membership_content_version: 2,
    membership_content_hash: reviewedMembership.contentHash
  });
  transition(sqlite, reviewedMembership, reviewedArtwork, 2);
  transition(sqlite, reviewedMembership, reviewedArtwork, 3);
  await enableSeo(sqlite, DB);
  assert.equal((await listPublicCatalog(DB, {q: 'Unbound Catholic Secret'})).total, 0);
  assert.equal((await listPublicCatalog(DB, {q: 'Hebrew Bound Secret'})).total, 0);
  assert.equal((await listPublicCatalog(DB, {category: 'Wrong Store Category'})).total, 0);
  await rejects404(() => getPublicArtwork(DB, shared.stable));
  await rejects404(() => getManagedMedia(DB, shared.asset, 'display', {publicOnly: true}));
  assert.deepEqual((await listPublicCatalog(DB, {q: 'Reviewed Version Two'})).items.map((item) => item.id), [reviewedArtwork.stable]);
  assert.equal((await getPublicArtwork(DB, reviewedArtwork.stable)).title, 'Reviewed Version Two');
  assert.equal((await getManagedMedia(DB, reviewedArtwork.asset, 'display', {publicOnly: true})).legacy_path, '/reviewed-version-two.jpg');
});
