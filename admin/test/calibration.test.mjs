import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  assertPublicationAllowed,
  calibrationMode,
  verifyCalibrationPublicationGuards
} from '../src/calibration.js';

const entrypoint = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');

const migrations = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql'
];

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrations) sqlite.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    first() { return sqlite.prepare(sql).get(...values) ?? null; }
  });
  return {sqlite, DB: {prepare(sql) { return wrap(sql); }}};
}

function seedMembership(sqlite, suffix) {
  const artwork = `calibration-artwork-${suffix}`;
  const revision = `calibration-revision-${suffix}`;
  const media = `calibration-media-${suffix}`;
  const membership = `calibration-membership-${suffix}`;
  const revisionHash = suffix[0].repeat(64);
  const membershipHash = suffix.at(-1).repeat(64);
  const storefront = sqlite.prepare("SELECT id FROM commerce_storefronts WHERE storefront_key='CATHOLIC_CHRISTIAN'").get().id;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `calibration-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,description,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,?,'Synthetic calibration',0,'{}',?,'test')`).run(revision, artwork, `Calibration ${suffix}`, revisionHash);
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,'Synthetic calibration')`).run(revision, media);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,publication_state,offered_for_sale,content_hash
  ) VALUES(?,?,?,?,?,'DRAFT',0,?)`).run(membership, artwork, storefront, `calibration-${suffix}`, `Calibration ${suffix}`, membershipHash);
  sqlite.prepare(`INSERT INTO catalog_membership_media(
    id,membership_id,media_asset_id,sort_order,is_primary,approval_ref
  ) VALUES(?,?,?,0,1,'calibration-media-approved')`).run(`calibration-membership-media-${suffix}`, membership, media);
  return {artwork, revision, revisionHash, membership, membershipHash, storefront};
}

function transition(sqlite, fixture, suffix, expectedState, targetState, action, {note = null, approval = null} = {}) {
  sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
    id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
    expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
    actor_subject,note,approval_ref,created_at
  ) VALUES(?,?,?,?,1,?,?,?,?,?,?,?,?,?,1700000000)`).run(
    `calibration-command-${suffix}`, suffix[0].repeat(64), fixture.membership, fixture.storefront,
    fixture.membershipHash, expectedState, targetState, action, fixture.revision, fixture.revisionHash,
    'calibration-reviewer', note, approval
  );
}

test('calibration mode is explicit and blocks the application publish route', () => {
  assert.equal(calibrationMode({}), false);
  assert.equal(calibrationMode({CALIBRATION_MODE: 'no'}), false);
  assert.equal(calibrationMode({CALIBRATION_MODE: 'yes'}), true);
  assert.throws(() => calibrationMode({CALIBRATION_MODE: 'true'}), /must be yes or no/);
  assert.doesNotThrow(() => assertPublicationAllowed({CALIBRATION_MODE: 'no'}));
  assert.throws(
    () => assertPublicationAllowed({CALIBRATION_MODE: 'yes'}),
    (error) => error.status === 409 && error.details?.code === 'CALIBRATION_NO_PUBLISH'
  );
  assert.match(entrypoint, /if \(calibrationMode\(env\)\) \{\s*await verifyCalibrationPublicationGuards\(env\.DB\);\s*await assertCommerceOriginDataReady\(env\.DB\);\s*\} else \{\s*await reconcileBaseline\(env\.DB\);\s*await backfillCatholicStorefront\(env\.DB\);\s*await backfillCatholicPublicationBindings\(env\.DB\);\s*await reconcileCommerceOrigins\(env\.DB\);\s*\}/);
  assert.match(entrypoint, /if \(request\.method === 'POST' && publish\) \{\s*assertPublicationAllowed\(env\);/);
});

test('tracked calibration guards are required and block every publication write path while allowing review', async () => {
  const {sqlite, DB} = database();
  await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable/);
  const publishCandidate = seedMembership(sqlite, 'publish');
  transition(sqlite, publishCandidate, 'submit-publish', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW');
  transition(sqlite, publishCandidate, 'approve-publish', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', {
    note: 'Qualified calibration content review', approval: 'calibration-qualified-approval'
  });
  transition(sqlite, publishCandidate, 'catalog-publish', 'APPROVED', 'CATALOG_APPROVED', 'CATALOG_APPROVE');
  const reviewCandidate = seedMembership(sqlite, 'review');

  sqlite.exec(readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8'));
  await verifyCalibrationPublicationGuards(DB);

  transition(sqlite, reviewCandidate, 'submit-review', 'DRAFT', 'CONTENT_REVIEW', 'SUBMIT_REVIEW');
  transition(sqlite, reviewCandidate, 'approve-review', 'CONTENT_REVIEW', 'APPROVED', 'APPROVE', {
    note: 'Nonpublication review remains available', approval: 'calibration-review-approval'
  });
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(reviewCandidate.membership).publication_state, 'APPROVED');

  assert.throws(
    () => sqlite.prepare('UPDATE catalog_artwork_heads SET published_revision_id=? WHERE artwork_id=?').run(
      publishCandidate.revision, publishCandidate.artwork
    ),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_publish_commands(
      id,artwork_id,revision_id,expected_head_version,quantity_changed,actor
    ) VALUES('publish-cal',?,?,1,0,'test')`).run(publishCandidate.artwork, publishCandidate.revision),
    /CALIBRATION_NO_PUBLISH/
  );
  const commandCount = sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(publishCandidate.membership).n;
  const eventCount = sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(publishCandidate.membership).n;
  assert.throws(
    () => transition(sqlite, publishCandidate, 'publish-membership', 'CATALOG_APPROVED', 'PUBLISHED', 'PUBLISH'),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(publishCandidate.membership).publication_state, 'CATALOG_APPROVED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(publishCandidate.membership).n, commandCount);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(publishCandidate.membership).n, eventCount);

  sqlite.exec('DROP TRIGGER calibration_never_publish_membership');
  await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable/);
});
