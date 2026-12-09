import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {executeStorefrontMembershipLifecycle} from '../src/storefront-membership-lifecycle-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql','0010_storefront_membership_lifecycle.sql'
];
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name,
  readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = Object.freeze({subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});

function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {sqlite, DB: {prepare(sql) { return statement(sql); }}};
}

function seedMembership(sqlite, suffix, {storefrontId = CATHOLIC_STOREFRONT_ID} = {}) {
  const artwork = `lifecycle-service-artwork-${suffix}`;
  const revision = `lifecycle-service-revision-${suffix}`;
  const media = `lifecycle-service-media-${suffix}`;
  const membership = `lifecycle-service-member-${suffix}`;
  const revisionHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'r')}r`.padEnd(64, 'r').slice(0, 64);
  const contentHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'm')}m`.padEnd(64, 'm').slice(0, 64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `lifecycle-service-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,'{}',?,'lifecycle-service-test')`).run(revision, artwork, `Lifecycle ${suffix}`, revisionHash);
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, media, `Lifecycle ${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Art','DRAFT',0,'en','ltr',1,?)`).run(
    membership,
    artwork,
    storefrontId,
    `lifecycle-service-${suffix}`,
    `Lifecycle ${suffix}`,
    `Description ${suffix}`,
    contentHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,content_version
    ) VALUES(?,?,?,?,'en','ltr',0,1,1)`).run(
    `lifecycle-service-membership-media-${suffix}`,
    membership,
    media,
    `Lifecycle ${suffix}`
  );
  return {artwork, revision, media, membership, storefrontId, revisionHash, contentHash};
}

function lifecycleInput(fixture, action, expectedState, requestId, extra = {}) {
  return {
    storefrontKey: fixture.storefrontId === CATHOLIC_STOREFRONT_ID ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId: fixture.membership,
    action,
    expectedState,
    expectedContentVersion: 1,
    expectedContentHash: fixture.contentHash,
    requestId,
    note: action === 'ARCHIVE' ? 'Owner requested archival.' : 'Owner requested private restoration.',
    ...extra
  };
}

async function lifecycle(DB, fixture, action, expectedState, requestId, extra = {}, actor = OWNER) {
  return executeStorefrontMembershipLifecycle(
    DB,
    lifecycleInput(fixture, action, expectedState, requestId, extra),
    actor
  );
}

async function approve(DB, fixture, suffix) {
  const base = {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId: fixture.membership,
    expectedContentVersion: 1,
    expectedContentHash: fixture.contentHash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash
  };
  await executeStorefrontPublicationCommand(DB, {
    ...base,
    action: 'SUBMIT_REVIEW',
    expectedState: 'DRAFT',
    requestId: `lifecycle-service-submit-${suffix}`
  }, OWNER);
  await executeStorefrontPublicationCommand(DB, {
    ...base,
    action: 'APPROVE',
    expectedState: 'CONTENT_REVIEW',
    requestId: `lifecycle-service-approve-${suffix}`,
    note: 'Owner reviewed this membership.',
    approvalRef: `lifecycle-service-approval-${suffix}`
  }, OWNER);
}

test('owner archive and restore are exact-CAS, idempotent, private, and omit audit secrets', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'owner');
  const archived = await lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-archive-owner');
  assert.deepEqual(archived, {
    command_id: 'lifecycle-service-archive-owner',
    membership_id: fixture.membership,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    action: 'ARCHIVE',
    from_state: 'DRAFT',
    to_state: 'ARCHIVED',
    content_version: 1,
    created_at: archived.created_at,
    idempotent: false
  });
  const replay = await lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-archive-owner');
  assert.equal(replay.idempotent, true);
  assert.equal(replay.to_state, 'ARCHIVED');
  const restored = await lifecycle(DB, fixture, 'RESTORE', 'ARCHIVED', 'lifecycle-service-restore-owner');
  assert.equal(restored.to_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'DRAFT');
  for (const result of [archived, replay, restored]) {
    assert.equal('request_hash' in result, false);
    assert.equal('actor_subject' in result, false);
    assert.equal('note' in result, false);
  }
});

test('lifecycle notes use normalized Unicode code-point bounds before any database write', async () => {
  const {sqlite, DB} = openDatabase();
  const short = seedMembership(sqlite, 'unicode-short');
  await assert.rejects(
    () => lifecycle(DB, short, 'ARCHIVE', 'DRAFT', 'lifecycle-service-unicode-short', {note: '😀'.repeat(4)}),
    (error) => error?.status === 400
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(short.membership).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(short.membership).n, 0);

  const minimum = seedMembership(sqlite, 'unicode-minimum');
  const minimumResult = await lifecycle(
    DB,
    minimum,
    'ARCHIVE',
    'DRAFT',
    'lifecycle-service-unicode-minimum',
    {note: '😀'.repeat(8)}
  );
  assert.equal(minimumResult.to_state, 'ARCHIVED');
  assert.equal(sqlite.prepare('SELECT length(note) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(minimum.membership).n, 8);

  const maximum = seedMembership(sqlite, 'unicode-maximum');
  const maximumResult = await lifecycle(
    DB,
    maximum,
    'ARCHIVE',
    'DRAFT',
    'lifecycle-service-unicode-maximum',
    {note: '😀'.repeat(2000)}
  );
  assert.equal(maximumResult.to_state, 'ARCHIVED');
  assert.equal(sqlite.prepare('SELECT length(note) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(maximum.membership).n, 2000);

  const over = seedMembership(sqlite, 'unicode-over');
  await assert.rejects(
    () => lifecycle(DB, over, 'ARCHIVE', 'DRAFT', 'lifecycle-service-unicode-over', {note: '😀'.repeat(2001)}),
    (error) => error?.status === 400
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(over.membership).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(over.membership).n, 0);
});

test('bound restore is server-derived UNPUBLISHED and never republishes', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'bound');
  await approve(DB, fixture, 'bound');
  const archive = await lifecycle(DB, fixture, 'ARCHIVE', 'APPROVED', 'lifecycle-service-archive-bound');
  assert.equal(archive.to_state, 'ARCHIVED');
  const restore = await lifecycle(DB, fixture, 'RESTORE', 'ARCHIVED', 'lifecycle-service-restore-bound');
  assert.equal(restore.to_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(fixture.membership).n, 1);
});

test('exact restore replay uses the stored server target even after the first immutable binding is added', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'late-binding');
  await lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-archive-late-binding');
  const input = lifecycleInput(fixture, 'RESTORE', 'ARCHIVED', 'lifecycle-service-restore-late-binding');
  const restored = await executeStorefrontMembershipLifecycle(DB, input, OWNER);
  assert.equal(restored.to_state, 'DRAFT');
  await approve(DB, fixture, 'late-binding');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(fixture.membership).n, 1);
  const replay = await executeStorefrontMembershipLifecycle(DB, input, OWNER);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.to_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'APPROVED');
});

test('owner boundary, storefront isolation, validation, request conflicts, and stale CAS fail closed', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'negative');
  await assert.rejects(
    () => lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-nonowner', {}, {
      subject: 'different-subject-0001', ownerSubject: OWNER.ownerSubject
    }),
    (error) => error?.status === 403
  );
  await assert.rejects(
    () => executeStorefrontMembershipLifecycle(DB, {
      ...lifecycleInput(fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-wrong-store'),
      storefrontKey: 'HEBREW_JEWISH'
    }, OWNER),
    (error) => error?.status === 404
  );
  await assert.rejects(
    () => lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-stale', {expectedContentHash: 'z'.repeat(64)}),
    (error) => error?.status === 409
  );
  await assert.rejects(
    () => lifecycle(DB, fixture, 'RESTORE', 'DRAFT', 'lifecycle-service-illegal-state'),
    (error) => error?.status === 400
  );
  await assert.rejects(
    () => executeStorefrontMembershipLifecycle(DB, {
      ...lifecycleInput(fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-extra-field'),
      targetState: 'ARCHIVED'
    }, OWNER),
    (error) => error?.status === 400
  );
  const accessor = lifecycleInput(fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-accessor');
  Object.defineProperty(accessor, 'action', {enumerable: true, get() { return 'ARCHIVE'; }});
  await assert.rejects(
    () => executeStorefrontMembershipLifecycle(DB, accessor, OWNER),
    (error) => error?.status === 400
  );
  const inherited = Object.create({action: 'ARCHIVE'});
  Object.assign(inherited, lifecycleInput(fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-inherited'));
  delete inherited.action;
  await assert.rejects(
    () => executeStorefrontMembershipLifecycle(DB, inherited, OWNER),
    (error) => error?.status === 400
  );

  await lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-request-conflict');
  await assert.rejects(
    () => lifecycle(DB, fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-service-request-conflict', {note: 'A different owner intent note.'}),
    (error) => error?.status === 409
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_events WHERE membership_id=?').get(fixture.membership).n, 1);
});

test('both fixed storefront identities are supported without cross-store authority', async () => {
  const {sqlite, DB} = openDatabase();
  const catholic = seedMembership(sqlite, 'catholic');
  const hebrew = seedMembership(sqlite, 'hebrew', {storefrontId: HEBREW_STOREFRONT_ID});
  const catholicResult = await lifecycle(DB, catholic, 'ARCHIVE', 'DRAFT', 'lifecycle-service-catholic-route');
  const hebrewResult = await lifecycle(DB, hebrew, 'ARCHIVE', 'DRAFT', 'lifecycle-service-hebrew-route');
  assert.equal(catholicResult.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(hebrewResult.storefront_key, 'HEBREW_JEWISH');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(catholic.membership).publication_state, 'ARCHIVED');
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(hebrew.membership).publication_state, 'ARCHIVED');
});
