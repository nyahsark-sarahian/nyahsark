import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest, ensureSchema} from '../src/schema.js';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {reconcileStorefrontSeoBaselines} from '../src/storefront-seo-backfill.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const BASE_MIGRATIONS = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql',
  '0011_storefront_membership_ordering.sql'
];
const SEO_SQL = readFileSync(new URL('../migrations/0012_storefront_membership_seo.sql', import.meta.url), 'utf8');
const REPUBLISH_SQL = readFileSync(new URL('../migrations/0013_storefront_membership_republish.sql', import.meta.url), 'utf8');
const CALIBRATION_SQL = readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8');
const OWNER = Object.freeze({subject: 'republish-owner-subject', ownerSubject: 'republish-owner-subject'});
const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function wrapDatabase(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const item of statements) results.push(await item.run());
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
  };
}

function database({baseOnly = false} = {}) {
  const sqlite = new DatabaseSync(':memory:');
  const names = baseOnly ? BASE_MIGRATIONS.slice(0, 2) : BASE_MIGRATIONS;
  for (const name of names) sqlite.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  sqlite.exec('PRAGMA foreign_keys=ON');
  return {sqlite, DB: wrapDatabase(sqlite)};
}

function seedMembership(sqlite, suffix, {sale = false, storefrontId = CATHOLIC_STOREFRONT_ID} = {}) {
  const artwork = `republish-artwork-${suffix}`;
  const revision = `republish-revision-${suffix}`;
  const media = `republish-media-${suffix}`;
  const membership = `republish-member-${suffix}`;
  const revisionHash = sha256(`republish-revision-${suffix}`);
  const contentHash = sha256(`republish-membership-${suffix}`);
  const snapshot = sale ? {
    offered_for_sale: true,
    base_price_cents: 4500,
    width_eighths: 80,
    height_eighths: 96
  } : {offered_for_sale: false};
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `republish-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,?,?,?,?,?,?,'republish-test')`).run(
    revision, artwork, `Republish ${suffix}`, sale ? 4500 : null, sale ? 80 : null, sale ? 96 : null,
    sale ? 1 : 0, JSON.stringify(snapshot), revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, media, `Republish ${suffix}`);
  if (sale) {
    const packing = `republish-packing-${suffix}`;
    const configuration = `republish-configuration-${suffix}`;
    sqlite.prepare(`INSERT INTO catalog_packing_profiles(
        id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit,enabled
      ) VALUES(?,'Republish packing',12,10,4,'in',32,'oz',1)`).run(packing);
    sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_configurations(
        revision_id,configuration_id,label,enabled,packing_profile_id,position
      ) VALUES(?,?,'Standard',1,?,0)`).run(revision, configuration, packing);
    sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock,reserved_stock) VALUES(?,2,0)').run(artwork);
    sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
        id,artwork_id,revision_id,policy_version,decision,source,
        reason_codes_json,messages_json,citations_json,actor
      ) VALUES(?,?,?,'canonical-listing-v1','allow','manual','[]','[]','[]','republish-test')`).run(
      `republish-assessment-${suffix}`, artwork, revision
    );
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',?,'en-US','ltr',1,?)`).run(
    membership, artwork, storefrontId, `republish-${suffix}`,
    `Republish ${suffix}`, `Exact republication fixture ${suffix}.`, sale ? 1 : 0, contentHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
    ) VALUES(?,?,?,?,'en-US','ltr',0,1,NULL,1)`).run(
    `republish-membership-media-${suffix}`, membership, media, `Republish ${suffix}`
  );
  return {
    artwork, revision, media, membership, revisionHash, contentHash, storefrontId,
    storefrontKey: storefrontId === CATHOLIC_STOREFRONT_ID ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH'
  };
}

function publicationInput(fixture, action, expectedState, requestId, extra = {}) {
  return {
    storefrontKey: fixture.storefrontKey, membershipId: fixture.membership, action, expectedState,
    expectedContentVersion: 1, expectedContentHash: fixture.contentHash,
    artworkRevisionId: fixture.revision, artworkRevisionHash: fixture.revisionHash, requestId, ...extra
  };
}

async function publishBeforeSeo(DB, fixture, label) {
  await executeStorefrontPublicationCommand(DB, publicationInput(fixture, 'SUBMIT_REVIEW', 'DRAFT', `${label}-submit`), OWNER);
  await executeStorefrontPublicationCommand(DB, publicationInput(fixture, 'APPROVE', 'CONTENT_REVIEW', `${label}-approve`, {
    note: 'Reviewed the exact membership content and media.', approvalRef: `${label}-approval-reference`
  }), OWNER);
  await executeStorefrontPublicationCommand(DB, publicationInput(fixture, 'CATALOG_APPROVE', 'APPROVED', `${label}-catalog`), OWNER);
  await executeStorefrontPublicationCommand(DB, publicationInput(fixture, 'PUBLISH', 'CATALOG_APPROVED', `${label}-publish`), OWNER);
}

async function enableRepublish(sqlite, DB) {
  sqlite.exec(SEO_SQL);
  await reconcileStorefrontSeoBaselines(DB);
  sqlite.exec(REPUBLISH_SQL);
}

function seoContext(sqlite, membershipId) {
  return sqlite.prepare(`SELECT seo_version AS expectedSeoVersion,seo_hash AS expectedSeoHash
    FROM catalog_membership_seo_heads WHERE membership_id=?`).get(membershipId);
}

async function unpublishedFixture(options = {}) {
  const {sqlite, DB} = database();
  const suffix = options.suffix || 'exact';
  const fixture = seedMembership(sqlite, suffix, options);
  await publishBeforeSeo(DB, fixture, `republish-${suffix}`);
  await enableRepublish(sqlite, DB);
  const seo = seoContext(sqlite, fixture.membership);
  await executeStorefrontPublicationCommand(
    DB, publicationInput(fixture, 'UNPUBLISH', 'PUBLISHED', `republish-${suffix}-unpublish`), OWNER
  );
  return {sqlite, DB, fixture, seo};
}

const status = (expected) => (error) => error?.status === expected;

test('REPUBLISH atomically restores only the exact bound UNPUBLISHED membership and replays immutable evidence', async () => {
  const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'success'});
  const publishedAt = sqlite.prepare('SELECT published_at FROM catalog_memberships WHERE id=?').get(fixture.membership).published_at;
  const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-command-success', {
    ...seo, note: 'Reviewed explicit republication request.'
  });
  const first = await executeStorefrontPublicationCommand(DB, input, OWNER);
  const replay = await executeStorefrontPublicationCommand(DB, input, OWNER);
  assert.deepEqual(
    [first.action, first.from_state, first.to_state, first.idempotent, replay.idempotent],
    ['REPUBLISH', 'UNPUBLISHED', 'PUBLISHED', false, true]
  );
  assert.equal(replay.command_id, first.command_id);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'PUBLISHED');
  assert.equal(sqlite.prepare('SELECT published_at FROM catalog_memberships WHERE id=?').get(fixture.membership).published_at, publishedAt);
  const event = sqlite.prepare(`SELECT action,from_state,to_state,expected_content_hash,artwork_revision_hash,
      expected_seo_version,expected_seo_hash
    FROM catalog_membership_republish_events WHERE command_id=?`).get(input.requestId);
  assert.deepEqual({...event}, {
    action: 'REPUBLISH', from_state: 'UNPUBLISHED', to_state: 'PUBLISHED',
    expected_content_hash: fixture.contentHash, artwork_revision_hash: fixture.revisionHash,
    expected_seo_version: seo.expectedSeoVersion, expected_seo_hash: seo.expectedSeoHash
  });
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 1);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...input, note: 'Changed reuse must conflict.'}, OWNER), status(409)
  );
  assert.throws(
    () => sqlite.prepare('UPDATE catalog_membership_republish_commands SET note=? WHERE id=?').run('tamper command', input.requestId),
    /MEMBERSHIP_REPUBLISH_COMMAND_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare('DELETE FROM catalog_membership_republish_events WHERE command_id=?').run(input.requestId),
    /MEMBERSHIP_REPUBLISH_EVENT_IMMUTABLE/
  );
});

test('REPUBLISH request ids collide symmetrically at the raw database boundary', async () => {
  {
    const {sqlite, fixture, seo} = await unpublishedFixture({suffix: 'transition-first-collision'});
    const transitionId = 'republish-transition-first-collision-unpublish';
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE id=?').get(transitionId).n, 1);
    assert.throws(
      () => sqlite.prepare(`INSERT INTO catalog_membership_republish_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
        expected_seo_version,expected_seo_hash,actor_subject,note,created_at
      ) VALUES(?,?,?,?,?,?,'UNPUBLISHED','PUBLISHED','REPUBLISH',?,?,?,?,?,?,?)`).run(
        transitionId, '1'.repeat(64), fixture.membership, fixture.storefrontId, 1, fixture.contentHash,
        fixture.revision, fixture.revisionHash, seo.expectedSeoVersion, seo.expectedSeoHash,
        OWNER.subject, 'A transition-ledger id cannot be reused for republication.', 1700000000
      ),
      /MEMBERSHIP_REPUBLISH_REQUEST_CONFLICT/
    );
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands WHERE id=?').get(transitionId).n, 0);
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
  }

  {
    const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'republish-first-collision'});
    const requestId = 'republish-first-collision-command';
    await executeStorefrontPublicationCommand(
      DB, publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', requestId, seo), OWNER
    );
    assert.throws(
      () => sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
        actor_subject,note,approval_ref,created_at
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','UNPUBLISHED','UNPUBLISH',?,?,?,NULL,NULL,?)`).run(
        requestId, '2'.repeat(64), fixture.membership, fixture.storefrontId, 1, fixture.contentHash,
        fixture.revision, fixture.revisionHash, OWNER.subject, 1700000001
      ),
      /MEMBERSHIP_TRANSITION_REQUEST_CONFLICT/
    );
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE id=?').get(requestId).n, 0);
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'PUBLISHED');
  }
});

test('REPUBLISH rejects client binding authority, wrong store, stale facts, collisions, and every non-UNPUBLISHED state', async () => {
  const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'adversarial'});
  const exact = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-command-adversarial', seo);
  let index = 0;
  for (const changed of [
    {expectedSeoHash: 'f'.repeat(64)}, {expectedSeoVersion: seo.expectedSeoVersion + 1},
    {artworkRevisionHash: 'e'.repeat(64)}, {expectedContentHash: 'd'.repeat(64)}
  ]) {
    await assert.rejects(
      () => executeStorefrontPublicationCommand(DB, {...exact, requestId: `republish-stale-${index++}`, ...changed}, OWNER), status(409)
    );
  }
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...exact, requestId: 'republish-missing-seo', expectedSeoVersion: undefined, expectedSeoHash: undefined}, OWNER), status(400)
  );
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...exact, requestId: 'republish-binding-authority', seoBindingId: 'attacker-binding'}, OWNER), status(400)
  );
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...exact, requestId: 'republish-wrong-store', storefrontKey: 'HEBREW_JEWISH'}, OWNER), status(404)
  );
  for (const state of ['DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','ARCHIVED']) {
    await assert.rejects(
      () => executeStorefrontPublicationCommand(DB, {...exact, requestId: `republish-invalid-${state}`, expectedState: state}, OWNER), status(400)
    );
  }
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...exact, requestId: 'republish-adversarial-unpublish'}, OWNER), status(409)
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);
  assert.throws(
    () => sqlite.prepare("UPDATE catalog_memberships SET publication_state='PUBLISHED' WHERE id=?").run(fixture.membership),
    /MEMBERSHIP_STATE_TRANSITION_REQUIRED/
  );
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_membership_republish_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
        expected_seo_version,expected_seo_hash,actor_subject,created_at
      ) VALUES('republish-direct-state',?,?,?,1,?,'ARCHIVED','PUBLISHED','REPUBLISH',?,?,?,?,?,1700000000)`).run(
      'a'.repeat(64), fixture.membership, CATHOLIC_STOREFRONT_ID, fixture.contentHash,
      fixture.revision, fixture.revisionHash, seo.expectedSeoVersion, seo.expectedSeoHash, OWNER.subject
    ), /CHECK constraint failed/
  );
  const archived = await executeStorefrontMembershipLifecycle(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN', membershipId: fixture.membership, action: 'ARCHIVE',
    expectedState: 'UNPUBLISHED', expectedContentVersion: 1, expectedContentHash: fixture.contentHash,
    requestId: 'republish-archive-safety', note: 'Archive remains an available negative safety action.'
  }, OWNER);
  assert.equal(archived.to_state, 'ARCHIVED');
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...exact, requestId: 'republish-archived-context'}, OWNER), status(409)
  );
});

test('REPUBLISH rechecks sale readiness and calibration blocks the state change without partial evidence', async () => {
  const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'sale', sale: true});
  const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-command-sale', seo);
  sqlite.prepare('UPDATE catalog_inventory SET physical_stock=reserved_stock WHERE artwork_id=?').run(fixture.artwork);
  await assert.rejects(() => executeStorefrontPublicationCommand(DB, input, OWNER), status(422));
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);

  sqlite.prepare('UPDATE catalog_inventory SET physical_stock=2,reserved_stock=0 WHERE artwork_id=?').run(fixture.artwork);
  sqlite.exec(CALIBRATION_SQL);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, input, OWNER),
    (error) => error?.status === 409 && error?.details?.code === 'CALIBRATION_NO_PUBLISH'
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);
});

test('REPUBLISH refuses non-ready or no-longer-exact approved media and current guards prevent that corruption', async () => {
  {
    const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'media-asset'});
    const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-media-asset-command', seo);
    assert.throws(
      () => sqlite.prepare("UPDATE catalog_media_assets SET state='failed' WHERE id=?").run(fixture.media),
      /BOUND_MEDIA_ASSET_IMMUTABLE/
    );
    sqlite.exec('DROP TRIGGER catalog_bound_media_asset_update');
    sqlite.prepare("UPDATE catalog_media_assets SET state='failed' WHERE id=?").run(fixture.media);
    await assert.rejects(() => executeStorefrontPublicationCommand(DB, input, OWNER), status(422));
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);
  }
  {
    const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'media-membership'});
    const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-media-membership-command', seo);
    assert.throws(
      () => sqlite.prepare('UPDATE catalog_membership_media SET approval_ref=? WHERE membership_id=?').run(
        'wrong-media-approval', fixture.membership
      ),
      /MEMBERSHIP_BOUND_MEDIA_IMMUTABLE/
    );
    sqlite.exec('DROP TRIGGER catalog_membership_bound_media_update');
    sqlite.prepare('UPDATE catalog_membership_media SET approval_ref=? WHERE membership_id=?').run(
      'wrong-media-approval', fixture.membership
    );
    await assert.rejects(() => executeStorefrontPublicationCommand(DB, input, OWNER), status(422));
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);
  }
});

test('REPUBLISH refuses missing exact revision or SEO bindings and binding evidence remains immutable', async () => {
  {
    const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'missing-revision-binding'});
    const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-missing-revision-binding-command', seo);
    assert.throws(
      () => sqlite.prepare('DELETE FROM catalog_membership_revision_bindings WHERE membership_id=?').run(fixture.membership),
      /MEMBERSHIP_BINDING_IMMUTABLE/
    );
    sqlite.exec('DROP TRIGGER catalog_membership_binding_immutable_delete');
    sqlite.prepare('DELETE FROM catalog_membership_revision_bindings WHERE membership_id=?').run(fixture.membership);
    await assert.rejects(
      () => executeStorefrontPublicationCommand(DB, input, OWNER),
      (error) => error?.status === 409 || error?.status === 422
    );
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  }
  {
    const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'missing-seo-binding'});
    const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-missing-seo-binding-command', seo);
    assert.throws(
      () => sqlite.prepare('DELETE FROM catalog_membership_seo_bindings WHERE membership_id=?').run(fixture.membership),
      /MEMBERSHIP_SEO_BINDING_IMMUTABLE/
    );
    sqlite.exec('DROP TRIGGER catalog_membership_seo_binding_immutable_delete');
    sqlite.prepare('DELETE FROM catalog_membership_seo_bindings WHERE membership_id=?').run(fixture.membership);
    await assert.rejects(() => executeStorefrontPublicationCommand(DB, input, OWNER), status(422));
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  }
});

test('failed and successful REPUBLISH attempts cannot mutate a peer-store membership', async () => {
  const {sqlite, DB, fixture, seo} = await unpublishedFixture({suffix: 'store-isolation'});
  const peer = seedMembership(sqlite, 'store-isolation-peer', {storefrontId: HEBREW_STOREFRONT_ID});
  const peerSnapshot = () => sqlite.prepare(`SELECT publication_state,content_version,content_hash,
      (SELECT count(*) FROM catalog_membership_media mm WHERE mm.membership_id=m.id) AS media_count,
      (SELECT position FROM catalog_storefront_membership_order o WHERE o.membership_id=m.id) AS store_position
    FROM catalog_memberships m WHERE id=?`).get(peer.membership);
  const before = {...peerSnapshot()};
  const base = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-store-isolation-command', seo);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...base, requestId: 'republish-store-isolation-failed', expectedSeoHash: 'a'.repeat(64)}, OWNER),
    status(409)
  );
  assert.deepEqual({...peerSnapshot()}, before);
  const success = await executeStorefrontPublicationCommand(DB, base, OWNER);
  assert.equal(success.to_state, 'PUBLISHED');
  assert.deepEqual({...peerSnapshot()}, before);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'PUBLISHED');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(peer.membership).publication_state, 'DRAFT');
});

test('REPUBLISH fails with a bounded service error when 0013 objects or its final marker are unavailable', async () => {
  const {sqlite, DB} = database();
  const fixture = seedMembership(sqlite, 'schema-unavailable');
  await publishBeforeSeo(DB, fixture, 'republish-schema-unavailable');
  sqlite.exec(SEO_SQL);
  await reconcileStorefrontSeoBaselines(DB);
  const seo = seoContext(sqlite, fixture.membership);
  await executeStorefrontPublicationCommand(
    DB, publicationInput(fixture, 'UNPUBLISH', 'PUBLISHED', 'republish-schema-unavailable-unpublish'), OWNER
  );
  const input = publicationInput(fixture, 'REPUBLISH', 'UNPUBLISHED', 'republish-schema-unavailable-command', seo);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, input, OWNER),
    (error) => error?.status === 500 && error?.message === 'Storefront republish schema is unavailable'
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');

  sqlite.exec(REPUBLISH_SQL);
  sqlite.exec('DROP INDEX catalog_membership_republish_schema_v1');
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, input, OWNER),
    (error) => error?.status === 500 && error?.message === 'Storefront republish schema is incomplete'
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events').get().n, 0);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
});

test('schema level 11 repairs REPUBLISH and reinstalls the final three-ledger state guard', async () => {
  const {sqlite, DB} = database({baseOnly: true});
  const schemas = [
    ...BASE_MIGRATIONS.slice(2).map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')),
    SEO_SQL, REPUBLISH_SQL
  ];
  resetSchemaReadinessForTest();
  await ensureSchema(DB, ...schemas);
  sqlite.exec('DROP TRIGGER catalog_membership_republish_context');
  sqlite.exec('DROP TRIGGER catalog_membership_transition_republish_request_scope');
  resetSchemaReadinessForTest();
  await ensureSchema(DB, ...schemas);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='catalog_membership_republish_context'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='catalog_membership_transition_republish_request_scope'").get().n, 1);
  const guard = sqlite.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='catalog_membership_state_transition_guard'").get().sql;
  assert.match(guard, /catalog_membership_transition_commands/);
  assert.match(guard, /catalog_membership_lifecycle_commands/);
  assert.match(guard, /catalog_membership_republish_commands/);
  resetSchemaReadinessForTest();
});
