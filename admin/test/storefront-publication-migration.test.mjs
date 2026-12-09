import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {d1MigrationScript, ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';
import {backfillCatholicPublicationBindings} from '../src/storefront-backfill.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql'
];
const migrationSql = Object.fromEntries(migrationNames.map((name) => [name, readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8')]));

function database(through = 8) {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames.slice(0, through)) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function d1(sqlite) {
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
    prepare(sql) { return wrap(sql); },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

function seedArtwork(sqlite, suffix, {stable = `workflow-${suffix}`, published = true, sale = null} = {}) {
  const artwork = `workflow-artwork-${suffix}`;
  const revision = `workflow-revision-${suffix}`;
  const media = `workflow-media-${suffix}`;
  const revisionHash = suffix.padEnd(64, suffix[0] || 'a').slice(0, 64);
  const offeredForSale = sale?.revisionOfferedForSale === false ? 0 : sale ? 1 : 0;
  const basePriceCents = sale ? (sale.basePriceCents ?? 2500) : null;
  const widthEighths = sale ? (sale.widthEighths ?? 80) : null;
  const heightEighths = sale ? (sale.heightEighths ?? 96) : null;
  const snapshot = sale ? {
    offered_for_sale: sale.snapshotOfferedForSale ?? true,
    base_price_cents: sale.snapshotBasePriceCents ?? basePriceCents,
    width_eighths: sale.snapshotWidthEighths ?? widthEighths,
    height_eighths: sale.snapshotHeightEighths ?? heightEighths
  } : {};
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,?,?,?,?,?,?,'workflow-test')`).run(
    revision, artwork, `Artwork ${suffix}`, basePriceCents, widthEighths, heightEighths,
    offeredForSale, JSON.stringify(snapshot), revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(
      id,artwork_id,source_kind,mime_type,state
    ) VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(
      revision_id,asset_id,position,is_main,alt_text
    ) VALUES(?,?,0,1,?)`).run(revision, media, `Artwork ${suffix}`);
  if (sale?.includeConfiguration !== false) {
    const packing = `packing-${suffix}`;
    const configuration = `configuration-${suffix}`;
    sqlite.prepare(`INSERT INTO catalog_packing_profiles(
        id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit,enabled
      ) VALUES(?,'Workflow packing',12,10,4,'in',32,'oz',?)`).run(packing, sale?.packingEnabled === false ? 0 : 1);
    sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_configurations(
        revision_id,configuration_id,label,enabled,packing_profile_id,position
      ) VALUES(?,?,'Standard',?,?,0)`).run(
      revision, configuration, sale?.configurationEnabled === false ? 0 : 1, packing
    );
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, published ? revision : null, published ? revision : null);
  if (sale) {
    sqlite.prepare(`INSERT INTO catalog_inventory(
        artwork_id,physical_stock,reserved_stock
      ) VALUES(?,?,?)`).run(artwork, sale.physicalStock ?? 2, sale.reservedStock ?? 0);
    if (sale.includeCompliance !== false) {
      sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
          id,artwork_id,revision_id,policy_version,decision,source,
          reason_codes_json,messages_json,citations_json,actor
        ) VALUES(?,?,?,'canonical-listing-v1',?,'manual','[]','[]','[]','workflow-test')`).run(
        `assessment-${suffix}`, artwork, revision, sale.complianceDecision ?? 'allow'
      );
    }
  }
  return {artwork, revision, revisionHash, media, stable};
}

function addRevision(sqlite, artwork, suffix, number) {
  const revision = `workflow-revision-${suffix}`;
  const revisionHash = suffix.padEnd(64, suffix[0] || 'z').slice(0, 64);
  const head = sqlite.prepare('SELECT working_revision_id,working_version FROM catalog_artwork_heads WHERE artwork_id=?').get(artwork);
  assert.equal(number, Number(head.working_version) + 1);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,parent_revision_id,title,snapshot_json,content_hash,actor
    ) VALUES(?,?,?,?,?, '{}',?,'workflow-test')`).run(revision, artwork, number, head.working_revision_id, `Artwork ${suffix}`, revisionHash);
  return {revision, revisionHash};
}

function seedMembership(sqlite, {
  id,
  artwork,
  storefront = CATHOLIC_STOREFRONT_ID,
  slug = id,
  state = 'DRAFT',
  approval = null,
  contentHash = 'm'.repeat(64),
  offeredForSale = false,
  title = `Membership ${id}`,
  description = '',
  taxonomy = null,
  locale = 'en',
  direction = 'ltr'
}) {
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,?)`).run(
    id, artwork, storefront, slug, title, description, taxonomy, state, offeredForSale ? 1 : 0,
    locale, direction, approval, contentHash
  );
  return {id, contentHash, storefront};
}

function addMembershipMedia(sqlite, membership, artwork, {approval = 'approved-media-reference'} = {}) {
  const id = `membership-media-${membership.id}`;
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,sort_order,is_primary,approval_ref
    ) VALUES(?,?,?,0,1,?)`).run(id, membership.id, artwork.media, approval);
  return id;
}

function seedLegacyAudit(sqlite, artwork, contentHash, stableId) {
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(artwork, JSON.stringify({
      stable_id: stableId,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      publication_state: 'PUBLISHED',
      content_hash: contentHash
    }));
}

function transition(sqlite, {
  id,
  membership,
  artwork,
  expectedState,
  targetState,
  action,
  requestHash = id[0].repeat(64),
  note = null,
  approval = null,
  ignore = false,
  createdAt = 1700000000
}) {
  return sqlite.prepare(`INSERT ${ignore ? 'OR IGNORE ' : ''}INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, requestHash, membership.id, membership.storefront || CATHOLIC_STOREFRONT_ID, 1, membership.contentHash,
    expectedState, targetState, action, artwork.revision, artwork.revisionHash,
    'reviewer-catholic-0001', note, approval, createdAt
  );
}

function approvedFixture(sqlite, suffix, {
  sale = null,
  membershipSale = Boolean(sale),
  title,
  description,
  taxonomy,
  locale,
  direction
} = {}) {
  const artwork = seedArtwork(sqlite, suffix, {sale});
  const membership = seedMembership(sqlite, {
    id: `membership-${suffix}`,
    artwork: artwork.artwork,
    slug: `membership-${suffix}`,
    contentHash: suffix[0].repeat(64),
    offeredForSale: membershipSale,
    title,
    description,
    taxonomy,
    locale,
    direction
  });
  addMembershipMedia(sqlite, membership, artwork);
  transition(sqlite, {
    id: `submit-${suffix}`, membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  transition(sqlite, {
    id: `approve-${suffix}`, membership, artwork,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    note: 'Qualified content review completed', approval: `approval-${suffix}`
  });
  return {artwork, membership};
}

function publishedFixture(sqlite, suffix, options = {}) {
  const fixture = approvedFixture(sqlite, suffix, options);
  transition(sqlite, {
    id: `catalog-${suffix}`, membership: fixture.membership, artwork: fixture.artwork,
    expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
  });
  transition(sqlite, {
    id: `publish-${suffix}`, membership: fixture.membership, artwork: fixture.artwork,
    expectedState: 'CATALOG_APPROVED', targetState: 'PUBLISHED', action: 'PUBLISH'
  });
  return fixture;
}

function workflowSnapshot(sqlite, membershipId) {
  const membership = sqlite.prepare(`SELECT publication_state,approval_ref,published_at,updated_at
    FROM catalog_memberships WHERE id=?`).get(membershipId);
  const binding = sqlite.prepare(`SELECT * FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(membershipId);
  const commands = sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_transition_commands
    WHERE membership_id=?`).get(membershipId).n;
  const events = sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_transition_events
    WHERE membership_id=?`).get(membershipId).n;
  return {membership: {...membership}, binding: binding ? {...binding} : null, commands, events};
}

function boundPresentationSnapshot(sqlite, membershipId) {
  const membership = sqlite.prepare(`SELECT
      storefront_slug,public_title,public_description,taxonomy_label,offered_for_sale,
      locale,direction,approval_ref,content_version,content_hash,publication_state
    FROM catalog_memberships WHERE id=?`).get(membershipId);
  const media = sqlite.prepare(`SELECT
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,
      approval_ref,content_version
    FROM catalog_membership_media WHERE membership_id=? ORDER BY sort_order,id`).all(membershipId);
  return {membership: {...membership}, media: media.map((row) => ({...row}))};
}

function assertReadinessFailure(sqlite, fixture, action, suffix) {
  const expectedState = action === 'PUBLISH' ? 'CATALOG_APPROVED' : 'APPROVED';
  const targetState = action === 'PUBLISH' ? 'PUBLISHED' : 'CATALOG_APPROVED';
  const before = workflowSnapshot(sqlite, fixture.membership.id);
  assert.throws(() => transition(sqlite, {
    id: `${action.toLowerCase()}-${suffix}`, membership: fixture.membership, artwork: fixture.artwork,
    expectedState, targetState, action
  }), /MEMBERSHIP_PUBLICATION_NOT_READY|MEMBERSHIP_TRANSITION_CONTEXT/);
  assert.deepEqual(workflowSnapshot(sqlite, fixture.membership.id), before, `${suffix} ${action} must be atomic`);
}

test('0008 upgrades and reruns while binding only existing published Catholic memberships', () => {
  const sqlite = database(7);
  const catholicArt = seedArtwork(sqlite, 'catholic', {stable: 'art-001'});
  const unverifiedArt = seedArtwork(sqlite, 'unverified', {stable: 'not-a-verified-baseline-item'});
  const hebrewArt = seedArtwork(sqlite, 'hebrew');
  const catholicMembership = seedMembership(sqlite, {
    id: 'membership-catholic-published', artwork: catholicArt.artwork, state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1', contentHash: 'c'.repeat(64)
  });
  const unverifiedMembership = seedMembership(sqlite, {
    id: 'membership-catholic-unverified', artwork: unverifiedArt.artwork, slug: 'unverified-item', state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1', contentHash: 'u'.repeat(64)
  });
  seedMembership(sqlite, {
    id: 'membership-hebrew-published', artwork: hebrewArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    state: 'PUBLISHED', approval: 'qualified-hebrew-review', contentHash: 'h'.repeat(64)
  });
  seedLegacyAudit(sqlite, catholicArt.artwork, catholicMembership.contentHash, catholicArt.stable);
  seedLegacyAudit(sqlite, unverifiedArt.artwork, unverifiedMembership.contentHash, unverifiedArt.stable);

  const script = d1MigrationScript(migrationSql['0008_storefront_publication_workflow.sql']);
  const newGuard = script.indexOf('CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_state_approval_guard');
  const oldDrop = script.indexOf('DROP TRIGGER IF EXISTS commerce_hebrew_membership_requires_approval');
  const oldReplacement = script.indexOf('CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_requires_approval', oldDrop);
  const readinessDrop = script.indexOf('DROP INDEX IF EXISTS catalog_membership_event_member');
  const readinessRestore = script.lastIndexOf('CREATE INDEX IF NOT EXISTS catalog_membership_event_member');
  assert.equal(script.trimStart().indexOf('DROP INDEX IF EXISTS catalog_membership_event_member;'), 0);
  assert.ok(readinessDrop >= 0 && readinessDrop < newGuard && newGuard < oldDrop && oldDrop < oldReplacement && oldReplacement < readinessRestore);
  sqlite.exec(script);
  sqlite.exec(script);

  const bindings = sqlite.prepare(`SELECT membership_id,storefront_id,artwork_revision_id
    FROM catalog_membership_revision_bindings ORDER BY membership_id`).all();
  assert.deepEqual(bindings.map((row) => ({...row})), [{
    membership_id: 'membership-catholic-published',
    storefront_id: CATHOLIC_STOREFRONT_ID,
    artwork_revision_id: catholicArt.revision
  }]);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name LIKE 'catalog_membership_transition_%'").get().n, 2);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_hebrew_membership_state_approval_guard'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_hebrew_membership_update_requires_approval'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_hebrew_membership_requires_approval'").get().n, 1);
  assert.throws(() => sqlite.prepare(`UPDATE catalog_membership_revision_bindings
    SET artwork_revision_hash=artwork_revision_hash WHERE membership_id='membership-catholic-published'`).run(), /MEMBERSHIP_BINDING_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`DELETE FROM catalog_membership_revision_bindings
    WHERE membership_id='membership-catholic-published'`).run(), /MEMBERSHIP_BINDING_IMMUTABLE/);
});

test('runtime binding backfill covers Catholic memberships created after 0008 without inventing Hebrew bindings', async () => {
  const sqlite = database();
  const catholicArt = seedArtwork(sqlite, 'late-catholic', {stable: 'art-003'});
  const unverifiedArt = seedArtwork(sqlite, 'late-unverified', {stable: 'unverified-late-item'});
  const hebrewArt = seedArtwork(sqlite, 'late-hebrew');
  const catholicMembership = seedMembership(sqlite, {
    id: 'membership-late-catholic', artwork: catholicArt.artwork, state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1', contentHash: 'l'.repeat(64)
  });
  const unverifiedMembership = seedMembership(sqlite, {
    id: 'membership-late-unverified', artwork: unverifiedArt.artwork, slug: 'late-unverified', state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1', contentHash: 'u'.repeat(64)
  });
  seedMembership(sqlite, {
    id: 'membership-late-hebrew', artwork: hebrewArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    state: 'PUBLISHED', approval: 'qualified-hebrew-review', contentHash: 'j'.repeat(64)
  });
  seedLegacyAudit(sqlite, catholicArt.artwork, catholicMembership.contentHash, catholicArt.stable);
  seedLegacyAudit(sqlite, unverifiedArt.artwork, unverifiedMembership.contentHash, unverifiedArt.stable);
  const DB = d1(sqlite);
  assert.deepEqual(await backfillCatholicPublicationBindings(DB), {inserted: 1, mismatched: [], mismatch_count: 0});
  assert.deepEqual(await backfillCatholicPublicationBindings(DB), {inserted: 0, mismatched: [], mismatch_count: 0});
  assert.deepEqual(sqlite.prepare(`SELECT membership_id FROM catalog_membership_revision_bindings
    ORDER BY membership_id`).all().map((row) => row.membership_id), ['membership-late-catholic']);

  const replacement = addRevision(sqlite, catholicArt.artwork, 'late-catholic-replacement', 2);
  sqlite.prepare(`UPDATE catalog_artwork_heads SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=2
    WHERE artwork_id=?`).run(replacement.revision, replacement.revision, replacement.revision, catholicArt.artwork);
  const mismatchReport = await backfillCatholicPublicationBindings(DB);
  assert.equal(mismatchReport.inserted, 0);
  assert.equal(mismatchReport.mismatch_count, 1);
  assert.deepEqual(mismatchReport.mismatched.map((row) => ({
    membership_id: row.membership_id,
    stable_id: row.stable_id,
    bound_artwork_revision_id: row.bound_artwork_revision_id,
    expected_artwork_revision_id: row.expected_artwork_revision_id
  })), [{
    membership_id: catholicMembership.id,
    stable_id: catholicArt.stable,
    bound_artwork_revision_id: catholicArt.revision,
    expected_artwork_revision_id: replacement.revision
  }]);
  assert.doesNotThrow(() => sqlite.exec(migrationSql['0008_storefront_publication_workflow.sql']));
  assert.equal(sqlite.prepare(`SELECT artwork_revision_id FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(catholicMembership.id).artwork_revision_id, catholicArt.revision);
});

test('Hebrew drafts and review are honest while final states require a qualified approval on insert and update', () => {
  const sqlite = database();
  const draftArt = seedArtwork(sqlite, 'hebrew-draft');
  const reviewArt = seedArtwork(sqlite, 'hebrew-review');
  const finalArt = seedArtwork(sqlite, 'hebrew-final');
  seedMembership(sqlite, {
    id: 'membership-hebrew-draft', artwork: draftArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    state: 'DRAFT', contentHash: 'd'.repeat(64)
  });
  seedMembership(sqlite, {
    id: 'membership-hebrew-review', artwork: reviewArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    state: 'CONTENT_REVIEW', contentHash: 'r'.repeat(64)
  });
  assert.throws(() => seedMembership(sqlite, {
    id: 'membership-hebrew-final', artwork: finalArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    state: 'APPROVED', contentHash: 'f'.repeat(64)
  }), /HEBREW_MEMBERSHIP_UNAPPROVED/);
  seedMembership(sqlite, {
    id: 'membership-hebrew-approved', artwork: finalArt.artwork, storefront: HEBREW_STOREFRONT_ID,
    slug: 'hebrew-approved', state: 'APPROVED', approval: 'qualified-hebrew-review', contentHash: 'a'.repeat(64)
  });
  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET approval_ref=NULL WHERE id='membership-hebrew-approved'").run(), /HEBREW_MEMBERSHIP_UNAPPROVED/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET publication_state='APPROVED' WHERE id='membership-hebrew-draft'").run(), /MEMBERSHIP_STATE_TRANSITION_REQUIRED|HEBREW_MEMBERSHIP_UNAPPROVED/);
  assert.equal(sqlite.prepare("SELECT publication_state FROM catalog_memberships WHERE id='membership-hebrew-draft'").get().publication_state, 'DRAFT');
});

test('membership artwork and media ownership remain immutable on updates', () => {
  const sqlite = database();
  const first = seedArtwork(sqlite, 'owner-one');
  const second = seedArtwork(sqlite, 'owner-two');
  seedMembership(sqlite, {id: 'membership-owner-one', artwork: first.artwork, contentHash: '1'.repeat(64)});
  seedMembership(sqlite, {id: 'membership-owner-two', artwork: second.artwork, contentHash: '2'.repeat(64)});
  sqlite.prepare("INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state) VALUES('workflow-media-one',?,'managed','image/webp','ready')").run(first.artwork);
  sqlite.prepare("INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state) VALUES('workflow-media-two',?,'managed','image/webp','ready')").run(second.artwork);
  sqlite.prepare(`INSERT INTO catalog_membership_media(
    id,membership_id,media_asset_id,sort_order,is_primary,approval_ref
  ) VALUES('workflow-membership-media','membership-owner-one','workflow-media-one',0,1,'approved-media')`).run();

  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET artwork_id=? WHERE id='membership-owner-one'").run(second.artwork), /MEMBERSHIP_ARTWORK_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_media SET media_asset_id='workflow-media-two' WHERE id='workflow-membership-media'").run(), /MEMBERSHIP_MEDIA_OWNER/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_media SET membership_id='membership-owner-two' WHERE id='workflow-membership-media'").run(), /MEMBERSHIP_MEDIA_OWNER/);
});

test('transition commands atomically apply state, exact binding, timestamps, and immutable audit events', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'command');
  const membership = seedMembership(sqlite, {
    id: 'membership-command-one', artwork: artwork.artwork, contentHash: 'q'.repeat(64)
  });
  addMembershipMedia(sqlite, membership, artwork);
  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET publication_state='CONTENT_REVIEW' WHERE id=?").run(membership.id), /MEMBERSHIP_STATE_TRANSITION_REQUIRED/);

  transition(sqlite, {
    id: 'submit-command-one', membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(membership.id).publication_state, 'CONTENT_REVIEW');
  const event = sqlite.prepare(`SELECT command_id,from_state,to_state,action,actor_subject
    FROM catalog_membership_transition_events WHERE id='submit-command-one'`).get();
  assert.deepEqual({...event}, {
    command_id: 'submit-command-one', from_state: 'DRAFT', to_state: 'CONTENT_REVIEW',
    action: 'SUBMIT_REVIEW', actor_subject: 'reviewer-catholic-0001'
  });
  const replay = transition(sqlite, {
    id: 'submit-command-one', membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW', ignore: true
  });
  assert.equal(replay.changes, 0);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM catalog_membership_transition_events WHERE command_id='submit-command-one'").get().n, 1);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(membership.id).publication_state, 'CONTENT_REVIEW');
  assert.throws(() => transition(sqlite, {
    id: 'submit-command-one', membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW',
    requestHash: 'x'.repeat(64), ignore: true
  }), /MEMBERSHIP_TRANSITION_REQUEST_CONFLICT/);
  assert.throws(() => transition(sqlite, {
    id: 'submit-command-two', membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  }), /MEMBERSHIP_TRANSITION_CONTEXT/);

  transition(sqlite, {
    id: 'approve-command-one', membership, artwork,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    note: 'Qualified content review completed', approval: 'catholic-review-approval-v1'
  });
  assert.deepEqual({...sqlite.prepare('SELECT publication_state,approval_ref FROM catalog_memberships WHERE id=?').get(membership.id)}, {
    publication_state: 'APPROVED', approval_ref: 'catholic-review-approval-v1'
  });
  assert.deepEqual({...sqlite.prepare(`SELECT artwork_revision_id,membership_content_version,approval_command_id
    FROM catalog_membership_revision_bindings WHERE membership_id=?`).get(membership.id)}, {
    artwork_revision_id: artwork.revision, membership_content_version: 1, approval_command_id: 'approve-command-one'
  });
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_revision_bindings SET artwork_revision_hash=artwork_revision_hash WHERE membership_id=?").run(membership.id), /MEMBERSHIP_BINDING_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("DELETE FROM catalog_membership_revision_bindings WHERE membership_id=?").run(membership.id), /MEMBERSHIP_BINDING_IMMUTABLE/);

  transition(sqlite, {
    id: 'catalog-approve-one', membership, artwork,
    expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
  });
  transition(sqlite, {
    id: 'publish-command-one', membership, artwork,
    expectedState: 'CATALOG_APPROVED', targetState: 'PUBLISHED', action: 'PUBLISH'
  });
  const published = sqlite.prepare('SELECT publication_state,published_at FROM catalog_memberships WHERE id=?').get(membership.id);
  assert.equal(published.publication_state, 'PUBLISHED');
  assert.ok(Number.isSafeInteger(published.published_at));
  transition(sqlite, {
    id: 'unpublish-command-one', membership, artwork,
    expectedState: 'PUBLISHED', targetState: 'UNPUBLISHED', action: 'UNPUBLISH'
  });
  const unpublished = sqlite.prepare('SELECT publication_state,published_at FROM catalog_memberships WHERE id=?').get(membership.id);
  assert.equal(unpublished.publication_state, 'UNPUBLISHED');
  assert.equal(unpublished.published_at, published.published_at);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(membership.id).n, 5);

  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_transition_commands SET note='Changed command' WHERE id='submit-command-one'").run(), /MEMBERSHIP_TRANSITION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("DELETE FROM catalog_membership_transition_commands WHERE id='submit-command-one'").run(), /MEMBERSHIP_TRANSITION_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_transition_events SET note='Changed event' WHERE id='submit-command-one'").run(), /MEMBERSHIP_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("DELETE FROM catalog_membership_transition_events WHERE id='submit-command-one'").run(), /MEMBERSHIP_EVENT_IMMUTABLE/);
});

test('publication readiness permits display-only and fully sale-ready membership flows', () => {
  const sqlite = database();
  const display = approvedFixture(sqlite, 'display-ready', {
    description: 'First line\nSecond line',
    taxonomy: 'Devotional art',
    locale: 'en-US'
  });
  transition(sqlite, {
    id: 'catalog-display-ready', membership: display.membership, artwork: display.artwork,
    expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
  });
  transition(sqlite, {
    id: 'publish-display-ready', membership: display.membership, artwork: display.artwork,
    expectedState: 'CATALOG_APPROVED', targetState: 'PUBLISHED', action: 'PUBLISH'
  });

  const sale = approvedFixture(sqlite, 'sale-ready', {sale: {}});
  transition(sqlite, {
    id: 'catalog-sale-ready', membership: sale.membership, artwork: sale.artwork,
    expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
  });
  transition(sqlite, {
    id: 'publish-sale-ready', membership: sale.membership, artwork: sale.artwork,
    expectedState: 'CATALOG_APPROVED', targetState: 'PUBLISHED', action: 'PUBLISH'
  });

  assert.deepEqual(sqlite.prepare(`SELECT id,publication_state FROM catalog_memberships
    WHERE id IN (?,?) ORDER BY id`).all(display.membership.id, sale.membership.id).map((row) => ({...row})), [
    {id: display.membership.id, publication_state: 'PUBLISHED'},
    {id: sale.membership.id, publication_state: 'PUBLISHED'}
  ]);
});

test('publication readiness fails closed at both catalog approval and publish for mutable current facts', () => {
  const cases = [
    ['archived-head', (sqlite, fixture) => sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=1 WHERE artwork_id=?').run(fixture.artwork.artwork)],
    ['no-stock', (sqlite, fixture) => sqlite.prepare('UPDATE catalog_inventory SET physical_stock=reserved_stock WHERE artwork_id=?').run(fixture.artwork.artwork)],
    ['disabled-packing', (sqlite) => sqlite.prepare('UPDATE catalog_packing_profiles SET enabled=0').run()],
    ['superseding-block', (sqlite, fixture) => sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
        id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
      ) VALUES('assessment-block-current',?,?,'canonical-listing-v1','block','manual','[]','[]','[]','workflow-test',4102444800)`).run(
      fixture.artwork.artwork, fixture.artwork.revision
    )]
  ];

  for (const action of ['CATALOG_APPROVE', 'PUBLISH']) {
    for (const [name, sabotage] of cases) {
      const sqlite = database();
      const suffix = `guard-${name}`;
      const fixture = approvedFixture(sqlite, suffix, {sale: {}});
      if (action === 'PUBLISH') {
        transition(sqlite, {
          id: `catalog-${suffix}`, membership: fixture.membership, artwork: fixture.artwork,
          expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
        });
      }
      sabotage(sqlite, fixture);
      assertReadinessFailure(sqlite, fixture, action, `${name}-${action.toLowerCase()}`);
    }
  }
});

test('pre-binding invalid media fails readiness and bound media cannot be sabotaged before publish', () => {
  for (const kind of ['failed-media', 'wrong-artwork-media']) {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, `prebind-${kind}`, {sale: {}});
    const membership = seedMembership(sqlite, {
      id: `membership-prebind-${kind}`,
      artwork: artwork.artwork,
      slug: `membership-prebind-${kind}`,
      contentHash: kind[0].repeat(64),
      offeredForSale: true
    });
    addMembershipMedia(sqlite, membership, artwork);
    if (kind === 'failed-media') {
      sqlite.prepare("UPDATE catalog_media_assets SET state='failed' WHERE id=?").run(artwork.media);
    } else {
      sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES('wrong-media-artwork','wrong-media-stable')").run();
      sqlite.prepare("UPDATE catalog_media_assets SET artwork_id='wrong-media-artwork' WHERE id=?").run(artwork.media);
    }
    transition(sqlite, {
      id: `submit-prebind-${kind}`, membership, artwork,
      expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
    });
    transition(sqlite, {
      id: `approve-prebind-${kind}`, membership, artwork,
      expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
      note: 'Qualified content review completed', approval: `approval-prebind-${kind}`
    });
    assertReadinessFailure(sqlite, {membership, artwork}, 'CATALOG_APPROVE', `prebind-${kind}`);
  }

  const sqlite = database();
  const fixture = approvedFixture(sqlite, 'bound-media-publish', {sale: {}});
  transition(sqlite, {
    id: 'catalog-bound-media-publish', membership: fixture.membership, artwork: fixture.artwork,
    expectedState: 'APPROVED', targetState: 'CATALOG_APPROVED', action: 'CATALOG_APPROVE'
  });
  assert.throws(
    () => sqlite.prepare("UPDATE catalog_media_assets SET state='failed' WHERE id=?").run(fixture.artwork.media),
    /BOUND_MEDIA_ASSET_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare("UPDATE catalog_media_assets SET artwork_id='wrong-media-artwork' WHERE id=?").run(fixture.artwork.media),
    /BOUND_MEDIA_ASSET_IMMUTABLE/
  );
  transition(sqlite, {
    id: 'publish-bound-media-publish', membership: fixture.membership, artwork: fixture.artwork,
    expectedState: 'CATALOG_APPROVED', targetState: 'PUBLISHED', action: 'PUBLISH'
  });
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership.id).publication_state, 'PUBLISHED');
});

test('catalog approval rejects unsafe public copy and malformed locale tokens atomically', () => {
  const cases = [
    ['blank-title', {title: '   \t'}],
    ['unsafe-title', {title: 'Unsafe\u202etitle'}],
    ['unsafe-description', {description: 'Unsafe\u2066description'}],
    ['description-control', {description: 'Unsafe\u0001description'}],
    ['unsafe-taxonomy', {taxonomy: 'Unsafe\u200fcategory'}],
    ['multiline-taxonomy', {taxonomy: 'Two\nlines'}],
    ['locale-nonletter-prefix', {locale: '1n-US'}],
    ['locale-underscore', {locale: 'en_US'}],
    ['locale-double-hyphen', {locale: 'en--US'}]
  ];
  for (const [name, options] of cases) {
    const sqlite = database();
    const fixture = approvedFixture(sqlite, `copy-${name}`, options);
    assertReadinessFailure(sqlite, fixture, 'CATALOG_APPROVE', name);
  }
});

test('bound published membership copy, sale attribution, approval, and media manifest are immutable', () => {
  const membershipMutations = [
    ['storefront-slug', 'UPDATE catalog_memberships SET storefront_slug=? WHERE id=?', 'replacement-slug'],
    ['public-title', 'UPDATE catalog_memberships SET public_title=? WHERE id=?', 'Unreviewed replacement'],
    ['public-description', 'UPDATE catalog_memberships SET public_description=? WHERE id=?', 'Unreviewed description'],
    ['taxonomy', 'UPDATE catalog_memberships SET taxonomy_label=? WHERE id=?', 'Unreviewed taxonomy'],
    ['display-to-sale', 'UPDATE catalog_memberships SET offered_for_sale=? WHERE id=?', 1],
    ['locale', 'UPDATE catalog_memberships SET locale=? WHERE id=?', 'he'],
    ['direction', 'UPDATE catalog_memberships SET direction=? WHERE id=?', 'rtl'],
    ['approval', 'UPDATE catalog_memberships SET approval_ref=? WHERE id=?', 'replacement-approval-ref'],
    ['content-version', 'UPDATE catalog_memberships SET content_version=? WHERE id=?', 2],
    ['content-hash', 'UPDATE catalog_memberships SET content_hash=? WHERE id=?', 'z'.repeat(64)]
  ];
  for (const [name, sql, value] of membershipMutations) {
    const sqlite = database();
    const fixture = publishedFixture(sqlite, `bound-${name}`);
    const before = boundPresentationSnapshot(sqlite, fixture.membership.id);
    assert.throws(
      () => sqlite.prepare(sql).run(value, fixture.membership.id),
      /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/,
      name
    );
    assert.deepEqual(boundPresentationSnapshot(sqlite, fixture.membership.id), before, name);
  }

  const mediaUpdates = [
    ['media-asset', 'media_asset_id', ({alternate}) => alternate],
    ['alt-text', 'alt_text', () => 'Unreviewed alternative text'],
    ['media-locale', 'locale', () => 'he'],
    ['media-direction', 'direction', () => 'rtl'],
    ['sort-order', 'sort_order', () => 1],
    ['primary', 'is_primary', () => 0],
    ['media-approval', 'approval_ref', () => 'replacement-media-approval'],
    ['media-version', 'content_version', () => 2]
  ];
  for (const [name, column, value] of mediaUpdates) {
    const sqlite = database();
    const fixture = publishedFixture(sqlite, `bound-${name}`);
    const alternate = `alternate-${name}`;
    sqlite.prepare(`INSERT INTO catalog_media_assets(
        id,artwork_id,source_kind,mime_type,state
      ) VALUES(?,?,'managed','image/webp','ready')`).run(alternate, fixture.artwork.artwork);
    const mediaId = `membership-media-${fixture.membership.id}`;
    const before = boundPresentationSnapshot(sqlite, fixture.membership.id);
    assert.throws(
      () => sqlite.prepare(`UPDATE catalog_membership_media SET ${column}=? WHERE id=?`).run(
        value({alternate}), mediaId
      ),
      /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/,
      name
    );
    assert.deepEqual(boundPresentationSnapshot(sqlite, fixture.membership.id), before, name);
  }

  {
    const sqlite = database();
    const fixture = publishedFixture(sqlite, 'bound-media-insert');
    const alternate = 'alternate-media-insert';
    sqlite.prepare(`INSERT INTO catalog_media_assets(
        id,artwork_id,source_kind,mime_type,state
      ) VALUES(?,?,'managed','image/webp','ready')`).run(alternate, fixture.artwork.artwork);
    const unbound = seedMembership(sqlite, {
      id: 'unbound-hebrew-media-target',
      artwork: fixture.artwork.artwork,
      storefront: HEBREW_STOREFRONT_ID,
      slug: 'unbound-hebrew-media-target',
      contentHash: 'h'.repeat(64)
    });
    const before = boundPresentationSnapshot(sqlite, fixture.membership.id);
    assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
      ) VALUES('extra-bound-media',?,?,'Extra','en','ltr',1,0,'approved-media-extra',1)`).run(
      fixture.membership.id, alternate
    ), /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/);
    assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
      ) VALUES(?,?,?,?, 'en','ltr',0,1,'approved-media-extra',1)`).run(
      `membership-media-${fixture.membership.id}`, unbound.id, fixture.artwork.media, 'Moved media'
    ), /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/);
    assert.deepEqual(boundPresentationSnapshot(sqlite, fixture.membership.id), before);
  }

  {
    const sqlite = database();
    const fixture = publishedFixture(sqlite, 'bound-media-delete');
    const before = boundPresentationSnapshot(sqlite, fixture.membership.id);
    assert.throws(
      () => sqlite.prepare('DELETE FROM catalog_membership_media WHERE membership_id=?').run(fixture.membership.id),
      /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/
    );
    assert.deepEqual(boundPresentationSnapshot(sqlite, fixture.membership.id), before);
    sqlite.prepare('UPDATE catalog_memberships SET public_title=public_title WHERE id=?').run(fixture.membership.id);
    sqlite.prepare('UPDATE catalog_membership_media SET alt_text=alt_text WHERE membership_id=?').run(fixture.membership.id);
    transition(sqlite, {
      id: 'unpublish-bound-media-delete', membership: fixture.membership, artwork: fixture.artwork,
      expectedState: 'PUBLISHED', targetState: 'UNPUBLISHED', action: 'UNPUBLISH'
    });
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(
      fixture.membership.id
    ).publication_state, 'UNPUBLISHED');
  }
});

test('catalog approval rejects malformed immutable sale snapshots and configuration facts atomically', () => {
  const cases = [
    ['revision-not-sale', {revisionOfferedForSale: false}],
    ['snapshot-not-sale', {snapshotOfferedForSale: false}],
    ['zero-base-price', {basePriceCents: 0}],
    ['zero-snapshot-price', {snapshotBasePriceCents: 0}],
    ['zero-snapshot-width', {snapshotWidthEighths: 0}],
    ['zero-snapshot-height', {snapshotHeightEighths: 0}],
    ['snapshot-price-lower', {basePriceCents: 2500, snapshotBasePriceCents: 2499}],
    ['snapshot-price-higher', {basePriceCents: 2499, snapshotBasePriceCents: 2500}],
    ['snapshot-width-lower', {widthEighths: 80, snapshotWidthEighths: 79}],
    ['snapshot-width-higher', {widthEighths: 79, snapshotWidthEighths: 80}],
    ['snapshot-height-lower', {heightEighths: 96, snapshotHeightEighths: 95}],
    ['snapshot-height-higher', {heightEighths: 95, snapshotHeightEighths: 96}],
    ['missing-configuration', {includeConfiguration: false}],
    ['disabled-configuration', {configurationEnabled: false}],
    ['missing-compliance', {includeCompliance: false}],
    ['nonallow-compliance', {complianceDecision: 'review'}]
  ];
  for (const [name, sale] of cases) {
    const sqlite = database();
    const fixture = approvedFixture(sqlite, `bad-${name}`, {sale});
    assertReadinessFailure(sqlite, fixture, 'CATALOG_APPROVE', name);
  }
});

test('changed INSERT OR REPLACE writes cannot rewrite immutable bindings, commands, or events', () => {
  const sqlite = database();
  const fixture = approvedFixture(sqlite, 'replace-guard');
  const bindingBefore = sqlite.prepare(`SELECT * FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(fixture.membership.id);
  const commandBefore = sqlite.prepare(`SELECT * FROM catalog_membership_transition_commands
    WHERE id='submit-replace-guard'`).get();
  const eventBefore = sqlite.prepare(`SELECT * FROM catalog_membership_transition_events
    WHERE id='submit-replace-guard'`).get();

  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,?,?,?,?)`).run(
    bindingBefore.membership_id, bindingBefore.storefront_id, bindingBefore.artwork_revision_id,
    bindingBefore.artwork_revision_hash, bindingBefore.membership_content_version,
    bindingBefore.membership_content_hash, bindingBefore.approval_command_id, bindingBefore.approved_at + 1
  ), /MEMBERSHIP_BINDING_MISMATCH/);

  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
      actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    commandBefore.id, commandBefore.request_hash, commandBefore.membership_id, commandBefore.storefront_id,
    commandBefore.expected_content_version, commandBefore.expected_content_hash, commandBefore.expected_state,
    commandBefore.target_state, commandBefore.action, commandBefore.artwork_revision_id,
    commandBefore.artwork_revision_hash, 'replacement-actor-0001', commandBefore.note,
    commandBefore.approval_ref, commandBefore.created_at
  ), /MEMBERSHIP_TRANSITION_REQUEST_CONFLICT/);

  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_membership_transition_events(
      id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      from_state,to_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    eventBefore.id, eventBefore.command_id, eventBefore.request_hash, eventBefore.membership_id,
    eventBefore.storefront_id, eventBefore.expected_content_version, eventBefore.expected_content_hash,
    eventBefore.from_state, eventBefore.to_state, eventBefore.action, eventBefore.artwork_revision_id,
    eventBefore.artwork_revision_hash, eventBefore.actor_subject, 'Changed immutable event note',
    eventBefore.approval_ref, eventBefore.created_at
  ), /MEMBERSHIP_EVENT_IMMUTABLE/);

  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO catalog_membership_transition_events(
      id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      from_state,to_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    'replacement-event-id', eventBefore.command_id, eventBefore.request_hash, eventBefore.membership_id,
    eventBefore.storefront_id, eventBefore.expected_content_version, eventBefore.expected_content_hash,
    eventBefore.from_state, eventBefore.to_state, eventBefore.action, eventBefore.artwork_revision_id,
    eventBefore.artwork_revision_hash, eventBefore.actor_subject, eventBefore.note,
    eventBefore.approval_ref, eventBefore.created_at
  ), /MEMBERSHIP_EVENT_IMMUTABLE/);

  const exactReplay = sqlite.prepare(`INSERT OR IGNORE INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
      actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    ...[
      'id','request_hash','membership_id','storefront_id','expected_content_version','expected_content_hash',
      'expected_state','target_state','action','artwork_revision_id','artwork_revision_hash',
      'actor_subject','note','approval_ref','created_at'
    ].map((column) => commandBefore[column])
  );
  assert.equal(exactReplay.changes, 0);
  assert.deepEqual({...sqlite.prepare(`SELECT * FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(fixture.membership.id)}, {...bindingBefore});
  assert.deepEqual({...sqlite.prepare(`SELECT * FROM catalog_membership_transition_commands
    WHERE id=?`).get(commandBefore.id)}, {...commandBefore});
  assert.deepEqual({...sqlite.prepare(`SELECT * FROM catalog_membership_transition_events
    WHERE id=?`).get(eventBefore.id)}, {...eventBefore});
});

test('historical commands cannot authorize later direct state changes', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'history');
  const membership = seedMembership(sqlite, {id: 'membership-history-one', artwork: artwork.artwork, contentHash: 'y'.repeat(64)});
  transition(sqlite, {id: 'history-submit-one', membership, artwork, expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'});
  transition(sqlite, {id: 'history-changes-one', membership, artwork, expectedState: 'CONTENT_REVIEW', targetState: 'CHANGES_REQUIRED', action: 'CHANGES_REQUIRED', note: 'First requested changes'});
  transition(sqlite, {id: 'history-submit-two', membership, artwork, expectedState: 'CHANGES_REQUIRED', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'});
  transition(sqlite, {id: 'history-changes-two', membership, artwork, expectedState: 'CONTENT_REVIEW', targetState: 'CHANGES_REQUIRED', action: 'CHANGES_REQUIRED', note: 'Second requested changes'});
  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET publication_state='CONTENT_REVIEW' WHERE id=?").run(membership.id), /MEMBERSHIP_STATE_TRANSITION_REQUIRED/);
});

test('transition and binding guards reject working-only and superseded revisions', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'revision-guard');
  const membership = seedMembership(sqlite, {id: 'membership-revision-guard', artwork: artwork.artwork, contentHash: 'v'.repeat(64)});
  const working = addRevision(sqlite, artwork.artwork, 'working-only', 2);
  sqlite.prepare('UPDATE catalog_artwork_heads SET working_revision_id=?,working_version=2 WHERE artwork_id=?').run(working.revision, artwork.artwork);
  assert.throws(() => transition(sqlite, {
    id: 'working-submit-one', membership, artwork: working,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  }), /MEMBERSHIP_TRANSITION_CONTEXT/);
  transition(sqlite, {
    id: 'published-submit-one', membership, artwork,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  const replacement = addRevision(sqlite, artwork.artwork, 'replacement-current', 3);
  sqlite.prepare(`UPDATE catalog_artwork_heads SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=3
    WHERE artwork_id=?`).run(replacement.revision, replacement.revision, replacement.revision, artwork.artwork);
  assert.throws(() => transition(sqlite, {
    id: 'stale-approve-one', membership, artwork,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    note: 'Stale approval attempt', approval: 'stale-review-approval'
  }), /MEMBERSHIP_TRANSITION_CONTEXT/);

  const legacyArt = seedArtwork(sqlite, 'legacy-stale', {stable: 'art-005'});
  const legacyMembership = seedMembership(sqlite, {
    id: 'membership-legacy-stale', artwork: legacyArt.artwork, state: 'PUBLISHED',
    approval: 'legacy-catholic-baseline-v1', contentHash: 'g'.repeat(64)
  });
  seedLegacyAudit(sqlite, legacyArt.artwork, legacyMembership.contentHash, legacyArt.stable);
  const legacyReplacement = addRevision(sqlite, legacyArt.artwork, 'legacy-new-current', 2);
  sqlite.prepare(`UPDATE catalog_artwork_heads SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=2
    WHERE artwork_id=?`).run(legacyReplacement.revision, legacyReplacement.revision, legacyReplacement.revision, legacyArt.artwork);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    ) VALUES(?,?,?,?,1,?,NULL,unixepoch())`).run(
    legacyMembership.id,CATHOLIC_STOREFRONT_ID,legacyArt.revision,legacyArt.revisionHash,legacyMembership.contentHash
  ), /MEMBERSHIP_BINDING_MISMATCH/);
});

test('schema bootstrap gives 0008 a separate level and repairs a missing workflow object', async () => {
  const sqlite = database(7);
  const DB = d1(sqlite);
  const args = migrationNames.slice(2).map((name) => migrationSql[name]);
  resetSchemaReadinessForTest();
  await ensureSchema(DB, ...args);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name='catalog_membership_revision_bindings'").get().n, 1);
  sqlite.exec('DROP INDEX catalog_membership_event_member');
  resetSchemaReadinessForTest();
  await ensureSchema(DB, ...args);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_membership_event_member'").get().n, 1);
  sqlite.exec('DROP TRIGGER commerce_hebrew_membership_requires_approval');
  resetSchemaReadinessForTest();
  await ensureSchema(DB, ...args);
  const repairedGuard = sqlite.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='commerce_hebrew_membership_requires_approval'").get().sql;
  assert.match(repairedGuard, /publication_state IN \('APPROVED','CATALOG_APPROVED','PUBLISHED'\)/);
  resetSchemaReadinessForTest();

  const auth = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
  assert.match(auth, /claims\.sub !== env\.SARAH_AUTH_SUB/);
});

test('forced 0008 repair exposes a controlled interruption after its first sentinel statement', async () => {
  const sqlite = database();
  const base = d1(sqlite);
  let interrupted = false;
  const DB = {
    ...base,
    async exec(sql) {
      if (!interrupted && sql.trimStart().startsWith('DROP INDEX IF EXISTS catalog_membership_event_member;')) {
        interrupted = true;
        sqlite.exec('DROP INDEX IF EXISTS catalog_membership_event_member;');
        throw new Error('CONTROLLED_WORKFLOW_INTERRUPTION');
      }
      sqlite.exec(sql);
      return {count: 0};
    }
  };
  const args = migrationNames.slice(2).map((name) => migrationSql[name]);
  sqlite.exec('DROP TRIGGER commerce_hebrew_membership_requires_approval');
  resetSchemaReadinessForTest();
  await assert.rejects(() => ensureSchema(DB, ...args), /CONTROLLED_WORKFLOW_INTERRUPTION/);
  assert.equal(interrupted, true);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name='catalog_membership_event_member'`).get().n, 0);

  resetSchemaReadinessForTest();
  await ensureSchema(base, ...args);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name='catalog_membership_event_member'`).get().n, 1);
  resetSchemaReadinessForTest();
});

test('offered-for-sale may change only in DRAFT or CHANGES_REQUIRED, including Hebrew display-only rows', () => {
  const sqlite = database();
  const draftArt = seedArtwork(sqlite, 'sale-draft');
  const draft = seedMembership(sqlite, {
    id: 'membership-sale-draft',
    artwork: draftArt.artwork,
    offeredForSale: false
  });
  sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=1 WHERE id=?').run(draft.id);
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?').get(draft.id).offered_for_sale, 1);
  sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=0 WHERE id=?').run(draft.id);

  const reviewArt = seedArtwork(sqlite, 'sale-review');
  const review = seedMembership(sqlite, {
    id: 'membership-sale-review',
    artwork: reviewArt.artwork,
    offeredForSale: false
  });
  addMembershipMedia(sqlite, review, reviewArt);
  transition(sqlite, {
    id: 'submit-sale-review', membership: review, artwork: reviewArt,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  const reviewBefore = sqlite.prepare('SELECT offered_for_sale,publication_state FROM catalog_memberships WHERE id=?').get(review.id);
  assert.equal(reviewBefore.publication_state, 'CONTENT_REVIEW');
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=1 WHERE id=?').run(review.id),
    /MEMBERSHIP_SALE_ELEVATION_FORBIDDEN/
  );
  assert.deepEqual(
    sqlite.prepare('SELECT offered_for_sale,publication_state FROM catalog_memberships WHERE id=?').get(review.id),
    reviewBefore
  );

  const approvedArt = seedArtwork(sqlite, 'sale-approved');
  const approved = seedMembership(sqlite, {
    id: 'membership-sale-approved',
    artwork: approvedArt.artwork,
    offeredForSale: false
  });
  addMembershipMedia(sqlite, approved, approvedArt);
  transition(sqlite, {
    id: 'submit-sale-approved', membership: approved, artwork: approvedArt,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  transition(sqlite, {
    id: 'approve-sale-approved', membership: approved, artwork: approvedArt,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    note: 'Qualified content review completed', approval: 'approval-sale-approved'
  });
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=1 WHERE id=?').run(approved.id),
    /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
  );
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?').get(approved.id).offered_for_sale, 0);

  const hebrewArt = seedArtwork(sqlite, 'hebrew-display');
  const hebrew = seedMembership(sqlite, {
    id: 'membership-hebrew-display',
    artwork: hebrewArt.artwork,
    storefront: HEBREW_STOREFRONT_ID,
    slug: 'hebrew-display-only',
    offeredForSale: false,
    contentHash: 'h'.repeat(64)
  });
  addMembershipMedia(sqlite, hebrew, hebrewArt, {approval: 'hebrew-media-approval'});
  transition(sqlite, {
    id: 'submit-hebrew-display', membership: hebrew, artwork: hebrewArt,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  transition(sqlite, {
    id: 'approve-hebrew-display', membership: hebrew, artwork: hebrewArt,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    note: 'Qualified Hebrew display review completed', approval: 'hebrew-display-approval'
  });
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=1 WHERE id=?').run(hebrew.id),
    /MEMBERSHIP_BOUND_CONTENT_IMMUTABLE/
  );
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?').get(hebrew.id).offered_for_sale, 0);

  const changesArt = seedArtwork(sqlite, 'sale-changes');
  const changes = seedMembership(sqlite, {
    id: 'membership-sale-changes',
    artwork: changesArt.artwork,
    offeredForSale: false
  });
  addMembershipMedia(sqlite, changes, changesArt);
  transition(sqlite, {
    id: 'submit-sale-changes', membership: changes, artwork: changesArt,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW'
  });
  transition(sqlite, {
    id: 'changes-sale-changes', membership: changes, artwork: changesArt,
    expectedState: 'CONTENT_REVIEW', targetState: 'CHANGES_REQUIRED', action: 'CHANGES_REQUIRED',
    note: 'Sale attribution must be re-authored'
  });
  sqlite.prepare('UPDATE catalog_memberships SET offered_for_sale=1 WHERE id=?').run(changes.id);
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?').get(changes.id).offered_for_sale, 1);
});

test('publication commands cannot mix a membership with the peer storefront', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'cross-store');
  const catholic = seedMembership(sqlite, {
    id: 'membership-cross-store-catholic',
    artwork: artwork.artwork,
    offeredForSale: false
  });
  addMembershipMedia(sqlite, catholic, artwork);
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,actor_subject,created_at
      ) VALUES(?,?,?,?,1,?,?,?,?,?,?,?,1700000000)`).run(
      'submit-cross-store-mix',
      'c'.repeat(64),
      catholic.id,
      HEBREW_STOREFRONT_ID,
      catholic.contentHash,
      'DRAFT',
      'CONTENT_REVIEW',
      'SUBMIT_REVIEW',
      artwork.revision,
      artwork.revisionHash,
      'reviewer-catholic-0001'
    ),
    /MEMBERSHIP_TRANSITION_CONTEXT/
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(catholic.id).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(catholic.id).n, 0);
});
