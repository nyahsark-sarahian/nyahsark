import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {getStorefrontCatalogPreview, previewLifecycleContext} from '../src/storefront-catalog-preview.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];

function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  sqlite.exec('PRAGMA foreign_keys=ON');
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() { return {meta: sqlite.prepare(sql).run(...values)}; },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {sqlite, DB: {prepare(sql) { return statement(sql); }}};
}

function lifecycle(sqlite, membership, contentHash, suffix, expectedState, targetState, action) {
  sqlite.prepare(`INSERT INTO catalog_membership_lifecycle_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,actor_subject,note,created_at
    ) VALUES(?,?,?,?,1,?,?,?,?,?,?,1700000000)`).run(
    `lifecycle-preview-${suffix}`,
    suffix[0].repeat(64),
    membership,
    CATHOLIC_STOREFRONT_ID,
    contentHash,
    expectedState,
    targetState,
    action,
    'owner-subject-0001',
    `Owner preview lifecycle ${action.toLowerCase()}.`
  );
}

test('preview lifecycle context is exact, independent of artwork head availability, and fails closed', () => {
  const valid = {
    id: 'lifecycle-preview-member-0001',
    publication_state: 'ARCHIVED',
    content_version: 3,
    content_hash: 'a'.repeat(64),
    is_bound: 0,
    archived_at: 1700000000,
    published_revision_id: null,
    artwork_revision_hash: null
  };
  assert.deepEqual(previewLifecycleContext(valid), {
    membership_id: valid.id,
    expected_state: 'ARCHIVED',
    expected_content_version: 3,
    expected_content_hash: valid.content_hash
  });
  for (const [reason, row] of [
    ['missing row', null],
    ['malformed id', {...valid, id: 'bad id'}],
    ['unknown state', {...valid, publication_state: 'READY'}],
    ['string version', {...valid, content_version: '3'}],
    ['bad hash', {...valid, content_hash: 'a'.repeat(63)}],
    ['unknown binding bit', {...valid, is_bound: 2}],
    ['string binding bit', {...valid, is_bound: '0'}]
  ]) assert.equal(previewLifecycleContext(row), null, reason);
});

test('preview returns server-derived restore destinations while publication context still requires a live head', async () => {
  const {sqlite, DB} = openDatabase();
  const unboundArtwork = 'lifecycle-preview-artwork-unbound';
  const unboundMember = 'lifecycle-preview-member-unbound';
  const unboundHash = 'u'.repeat(64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(unboundArtwork, 'lifecycle-preview-unbound');
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,'','ARCHIVED',0,'en','ltr',1,?)`).run(
    unboundMember,
    unboundArtwork,
    CATHOLIC_STOREFRONT_ID,
    'lifecycle-preview-unbound',
    'Unbound archived membership',
    unboundHash
  );

  const boundArtwork = 'lifecycle-preview-artwork-bound';
  const boundRevision = 'lifecycle-preview-revision-bound';
  const boundMember = 'lifecycle-preview-member-bound';
  const boundRevisionHash = 'r'.repeat(64);
  const boundHash = 'b'.repeat(64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(boundArtwork, 'art-001');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,'Bound preview',0,'{}',?,'lifecycle-preview-test')`).run(
    boundRevision,
    boundArtwork,
    boundRevisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(boundArtwork, boundRevision, boundRevision, boundRevision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,'','PUBLISHED',0,'en','ltr','legacy-catholic-baseline-v1',1,?)`).run(
    boundMember,
    boundArtwork,
    CATHOLIC_STOREFRONT_ID,
    'lifecycle-preview-bound',
    'Bound archived membership',
    boundHash
  );
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    boundArtwork,
    JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: boundHash})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,1,?,NULL,1700000000)`).run(
    boundMember,
    CATHOLIC_STOREFRONT_ID,
    boundRevision,
    boundRevisionHash,
    boundHash
  );
  lifecycle(sqlite, boundMember, boundHash, 'archive-bound', 'PUBLISHED', 'ARCHIVED', 'ARCHIVE');
  sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=1700000001 WHERE artwork_id=?').run(boundArtwork);

  const preview = await getStorefrontCatalogPreview(DB, 'CATHOLIC_CHRISTIAN');
  const unbound = preview.items.find((item) => item.storefront_slug === 'lifecycle-preview-unbound');
  const bound = preview.items.find((item) => item.storefront_slug === 'lifecycle-preview-bound');
  assert.deepEqual(unbound.lifecycle_context, {
    membership_id: unboundMember,
    expected_state: 'ARCHIVED',
    expected_content_version: 1,
    expected_content_hash: unboundHash
  });
  assert.equal(unbound.restore_destination, 'DRAFT');
  assert.equal(unbound.command_context, null);
  assert.equal(unbound.authoring_context, null);
  assert.deepEqual(bound.lifecycle_context, {
    membership_id: boundMember,
    expected_state: 'ARCHIVED',
    expected_content_version: 1,
    expected_content_hash: boundHash
  });
  assert.equal(bound.restore_destination, 'UNPUBLISHED');
  assert.equal(bound.command_context, null);
  assert.equal(bound.authoring_context, null);
});
