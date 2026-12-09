import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {d1MigrationScript, ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';

const CATHOLIC_STOREFRONT_ID = '00000000-0000-5100-8000-000000000001';
const HEBREW_STOREFRONT_ID = '00000000-0000-5100-8000-000000000002';
const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql'
];
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

function database(through = 9) {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames.slice(0, through)) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function d1(sqlite) {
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
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

function seedArtwork(sqlite, suffix, {published = true, archived = false, assetCount = 2} = {}) {
  const artwork = `author-artwork-${suffix}`;
  const revision = `author-revision-${suffix}`;
  const revisionHash = (suffix[0] || 'a').repeat(64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, `author-stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,'{}',?,'authoring-test')`)
    .run(revision, artwork, `Artwork ${suffix}`, revisionHash);
  const assets = [];
  for (let index = 0; index < assetCount; index += 1) {
    const asset = `author-asset-${suffix}-${index}`;
    assets.push(asset);
    sqlite.prepare(`INSERT INTO catalog_media_assets(
        id,artwork_id,source_kind,mime_type,state
      ) VALUES(?,?,'managed','image/webp','ready')`).run(asset, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_photos(
        revision_id,asset_id,position,is_main,alt_text
      ) VALUES(?,?,?,?,?)`).run(revision, asset, index, index === 0 ? 1 : 0, `Asset ${index}`);
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,
      working_version,archived_at
    ) VALUES(?,?,?,?,1,?)`).run(
    artwork, revision, published ? revision : null, published ? revision : null,
    archived ? 1700000000 : null
  );
  return {artwork, revision, revisionHash, assets};
}

function addReadyAsset(sqlite, artwork, suffix) {
  const asset = `author-extra-${suffix}`;
  sqlite.prepare(`INSERT INTO catalog_media_assets(
      id,artwork_id,source_kind,mime_type,state
    ) VALUES(?,?,'managed','image/webp','ready')`).run(asset, artwork);
  return asset;
}

function seedMembership(sqlite, artwork, suffix, {
  storefront = CATHOLIC_STOREFRONT_ID,
  slug = `membership-${suffix}`,
  state = 'DRAFT',
  version = 1,
  hash = (suffix[0] || 'm').repeat(64),
  approval = null
} = {}) {
  const id = `author-membership-${suffix}`;
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,'',?,0,?,?,?)`).run(
    id, artwork.artwork, storefront, slug, `Membership ${suffix}`, state, approval, version, hash
  );
  return {id, artworkId: artwork.artwork, storefront, slug, state, version, hash};
}

function addMembershipMedia(sqlite, membership, assets, {
  version = membership.version,
  approval = null,
  primary = true,
  firstSort = 0
} = {}) {
  assets.forEach((asset, index) => {
    sqlite.prepare(`INSERT INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref,content_version
      ) VALUES(?,?,?,?,?,?,?,?)`).run(
      `author-member-media-${membership.id}-${index}`,
      membership.id,
      asset,
      `Membership asset ${index}`,
      firstSort + index,
      primary && index === 0 ? 1 : 0,
      approval,
      version
    );
  });
}

function authoringCommand({
  suffix,
  artwork,
  membershipId = `author-membership-${suffix}`,
  storefront = CATHOLIC_STOREFRONT_ID,
  action = 'CREATE',
  expectedVersion = null,
  expectedHash = null,
  targetVersion = action === 'CREATE' ? 1 : Number(expectedVersion) + 1,
  targetHash = (suffix[0] || 't').repeat(64),
  slug = `membership-${suffix}`,
  createdAt = 1700000000
}) {
  return {
    id: `author-command-${suffix}`,
    requestHash: (suffix.at(-1) || 'r').repeat(64),
    storefront,
    membershipId,
    artworkId: artwork.artwork,
    action,
    expectedVersion,
    expectedHash,
    targetVersion,
    targetHash,
    slug,
    actor: 'owner-subject-0001',
    createdAt
  };
}

function insertAuthoringCommand(sqlite, command) {
  return sqlite.prepare(`INSERT INTO catalog_membership_authoring_commands(
      id,request_hash,storefront_id,membership_id,artwork_id,action,
      expected_content_version,expected_content_hash,target_content_version,target_content_hash,
      target_storefront_slug,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    command.id, command.requestHash, command.storefront, command.membershipId,
    command.artworkId, command.action, command.expectedVersion, command.expectedHash,
    command.targetVersion, command.targetHash, command.slug, command.actor, command.createdAt
  );
}

function insertAuthoringEvent(sqlite, command, overrides = {}) {
  const event = {...command, ...overrides};
  return sqlite.prepare(`INSERT INTO catalog_membership_authoring_events(
      id,command_id,request_hash,storefront_id,membership_id,artwork_id,action,
      expected_content_version,expected_content_hash,target_content_version,target_content_hash,
      target_storefront_slug,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    event.eventId ?? event.id, event.commandId ?? command.id, event.requestHash,
    event.storefront, event.membershipId, event.artworkId, event.action,
    event.expectedVersion, event.expectedHash, event.targetVersion, event.targetHash,
    event.slug, event.actor, event.createdAt
  );
}

function insertMembershipFromCommand(sqlite, command, {state = 'DRAFT', approval = null} = {}) {
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?,'',?,0,?,?,?)`).run(
    command.membershipId, command.artworkId, command.storefront, command.slug,
    `Membership ${command.membershipId}`, state, approval, command.targetVersion, command.targetHash
  );
  return {
    id: command.membershipId,
    artworkId: command.artworkId,
    storefront: command.storefront,
    slug: command.slug,
    state,
    version: command.targetVersion,
    hash: command.targetHash
  };
}

function completeCreate(sqlite, command, assets, mediaOptions = {}, membershipOptions = {}) {
  sqlite.exec('BEGIN');
  insertAuthoringCommand(sqlite, command);
  const membership = insertMembershipFromCommand(sqlite, command, membershipOptions);
  addMembershipMedia(sqlite, membership, assets, mediaOptions);
  insertAuthoringEvent(sqlite, command);
  sqlite.exec('COMMIT');
  return membership;
}

function transition(sqlite, command) {
  sqlite.prepare(`INSERT INTO catalog_membership_transition_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
      actor_subject,note,approval_ref,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    command.id, command.requestHash, command.membershipId, command.storefront,
    command.expectedVersion, command.expectedHash, command.expectedState,
    command.targetState, command.action, command.revision, command.revisionHash,
    'reviewer-subject-0001', command.note ?? null, command.approval ?? null,
    command.createdAt ?? 1700000100
  );
}

function transitionSnapshot(sqlite, membershipId, commandId) {
  const membership = sqlite.prepare(`SELECT publication_state,approval_ref,updated_at
    FROM catalog_memberships WHERE id=?`).get(membershipId);
  const media = sqlite.prepare(`SELECT id,approval_ref,content_version FROM catalog_membership_media
    WHERE membership_id=? ORDER BY id`).all(membershipId);
  const command = sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_transition_commands
    WHERE id=?`).get(commandId).n;
  const binding = sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_revision_bindings
    WHERE approval_command_id=?`).get(commandId).n;
  const event = sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_transition_events
    WHERE command_id=?`).get(commandId).n;
  return {membership: {...membership}, media: media.map((row) => ({...row})), command, binding, event};
}

test('0009 CREATE intent requires an exact empty storefront slot and a current published artwork revision', () => {
  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'create-valid');
    const command = authoringCommand({suffix: 'create-valid', artwork});
    assert.doesNotThrow(() => insertAuthoringCommand(sqlite, command));
  }

  const rejected = [
    {
      name: 'unknown storefront',
      arrange(sqlite) {
        const artwork = seedArtwork(sqlite, 'create-store');
        return authoringCommand({suffix: 'create-store', artwork, storefront: 'missing-storefront'});
      }
    },
    {
      name: 'target membership already exists',
      arrange(sqlite) {
        const artwork = seedArtwork(sqlite, 'create-id');
        const existing = seedMembership(sqlite, artwork, 'create-id');
        const other = seedArtwork(sqlite, 'create-id-other');
        return authoringCommand({
          suffix: 'create-id-command', artwork: other, membershipId: existing.id,
          slug: 'create-id-command'
        });
      }
    },
    {
      name: 'artwork already belongs to storefront',
      arrange(sqlite) {
        const artwork = seedArtwork(sqlite, 'create-artwork');
        seedMembership(sqlite, artwork, 'create-artwork-existing');
        return authoringCommand({suffix: 'create-artwork-command', artwork});
      }
    },
    {
      name: 'store-local slug is occupied',
      arrange(sqlite) {
        const occupiedArtwork = seedArtwork(sqlite, 'create-slug-occupied');
        seedMembership(sqlite, occupiedArtwork, 'create-slug-existing', {slug: 'occupied-slug'});
        const artwork = seedArtwork(sqlite, 'create-slug-target');
        return authoringCommand({suffix: 'create-slug-command', artwork, slug: 'occupied-slug'});
      }
    },
    {
      name: 'artwork has no published revision',
      arrange(sqlite) {
        const artwork = seedArtwork(sqlite, 'create-unpublished', {published: false});
        return authoringCommand({suffix: 'create-unpublished', artwork});
      }
    },
    {
      name: 'published artwork is archived',
      arrange(sqlite) {
        const artwork = seedArtwork(sqlite, 'create-archived', {archived: true});
        return authoringCommand({suffix: 'create-archived', artwork});
      }
    }
  ];

  for (const scenario of rejected) {
    const sqlite = database();
    const command = scenario.arrange(sqlite);
    assert.throws(
      () => insertAuthoringCommand(sqlite, command),
      /MEMBERSHIP_AUTHORING_CONTEXT/,
      scenario.name
    );
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_authoring_commands`).get().n, 0);
  }
});

test('0009 UPDATE intent requires editable exact unbound content and rejects store-local slug collisions', () => {
  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'update-valid');
    const membership = seedMembership(sqlite, artwork, 'update-valid', {state: 'CHANGES_REQUIRED'});
    const command = authoringCommand({
      suffix: 'update-valid', artwork, membershipId: membership.id, action: 'UPDATE',
      expectedVersion: membership.version, expectedHash: membership.hash,
      targetHash: 'u'.repeat(64), slug: 'updated-valid'
    });
    assert.doesNotThrow(() => insertAuthoringCommand(sqlite, command));
  }

  for (const [label, mutate] of [
    ['wrong storefront', (command) => ({...command, storefront: HEBREW_STOREFRONT_ID})],
    ['wrong artwork', (command, _membership, other) => ({...command, artworkId: other.artwork})],
    ['wrong expected version', (command) => ({...command, expectedVersion: 2, targetVersion: 3})],
    ['wrong expected hash', (command) => ({...command, expectedHash: 'x'.repeat(64)})]
  ]) {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, `update-${label.replaceAll(' ', '-')}`);
    const other = seedArtwork(sqlite, `update-${label.replaceAll(' ', '-')}-other`);
    const membership = seedMembership(sqlite, artwork, `update-${label.replaceAll(' ', '-')}`);
    const base = authoringCommand({
      suffix: `update-${label.replaceAll(' ', '-')}`, artwork, membershipId: membership.id,
      action: 'UPDATE', expectedVersion: membership.version, expectedHash: membership.hash,
      targetHash: 'u'.repeat(64), slug: `updated-${label.replaceAll(' ', '-')}`
    });
    assert.throws(
      () => insertAuthoringCommand(sqlite, mutate(base, membership, other)),
      /MEMBERSHIP_AUTHORING_CONTEXT/,
      label
    );
  }

  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'update-state');
    const membership = seedMembership(sqlite, artwork, 'update-state', {state: 'CONTENT_REVIEW'});
    const command = authoringCommand({
      suffix: 'update-state', artwork, membershipId: membership.id, action: 'UPDATE',
      expectedVersion: 1, expectedHash: membership.hash, targetHash: 'u'.repeat(64)
    });
    assert.throws(() => insertAuthoringCommand(sqlite, command), /MEMBERSHIP_AUTHORING_CONTEXT/);
  }

  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'update-slug');
    const membership = seedMembership(sqlite, artwork, 'update-slug');
    const occupiedArtwork = seedArtwork(sqlite, 'update-slug-occupied');
    seedMembership(sqlite, occupiedArtwork, 'update-slug-occupied', {slug: 'occupied-update-slug'});
    const command = authoringCommand({
      suffix: 'update-slug', artwork, membershipId: membership.id, action: 'UPDATE',
      expectedVersion: 1, expectedHash: membership.hash, targetHash: 'u'.repeat(64),
      slug: 'occupied-update-slug'
    });
    assert.throws(() => insertAuthoringCommand(sqlite, command), /MEMBERSHIP_AUTHORING_CONTEXT/);
  }

  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'update-bound', {assetCount: 1});
    const membership = seedMembership(sqlite, artwork, 'update-bound');
    addMembershipMedia(sqlite, membership, artwork.assets, {approval: 'existing-approval-ref'});
    transition(sqlite, {
      id: 'submit-update-bound', requestHash: 's'.repeat(64), membershipId: membership.id,
      storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
      expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW',
      revision: artwork.revision, revisionHash: artwork.revisionHash
    });
    transition(sqlite, {
      id: 'approve-update-bound', requestHash: 'a'.repeat(64), membershipId: membership.id,
      storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
      expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
      revision: artwork.revision, revisionHash: artwork.revisionHash,
      note: 'Approval creates an immutable revision binding', approval: 'approval-update-bound'
    });
    sqlite.exec('DROP TRIGGER catalog_membership_state_transition_guard');
    sqlite.prepare(`UPDATE catalog_memberships SET publication_state='DRAFT' WHERE id=?`).run(membership.id);
    const command = authoringCommand({
      suffix: 'update-bound', artwork, membershipId: membership.id, action: 'UPDATE',
      expectedVersion: 1, expectedHash: membership.hash, targetHash: 'u'.repeat(64),
      slug: 'update-bound-next'
    });
    assert.throws(() => insertAuthoringCommand(sqlite, command), /MEMBERSHIP_AUTHORING_CONTEXT/);
  }
});

test('0009 completion accepts exact CREATE and UPDATE manifests and preserves editable UPDATE state', () => {
  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'complete-create');
    const command = authoringCommand({suffix: 'complete-create', artwork});
    const membership = completeCreate(sqlite, command, artwork.assets);
    assert.deepEqual(
      {...sqlite.prepare(`SELECT storefront_id,artwork_id,storefront_slug,publication_state,
          approval_ref,content_version,content_hash
        FROM catalog_memberships WHERE id=?`).get(membership.id)},
      {
        storefront_id: command.storefront,
        artwork_id: command.artworkId,
        storefront_slug: command.slug,
        publication_state: 'DRAFT',
        approval_ref: null,
        content_version: 1,
        content_hash: command.targetHash
      }
    );
    assert.deepEqual(
      sqlite.prepare(`SELECT sort_order,is_primary,approval_ref,content_version
        FROM catalog_membership_media WHERE membership_id=? ORDER BY sort_order`).all(membership.id)
        .map((row) => ({...row})),
      [
        {sort_order: 0, is_primary: 1, approval_ref: null, content_version: 1},
        {sort_order: 1, is_primary: 0, approval_ref: null, content_version: 1}
      ]
    );
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_authoring_events
      WHERE command_id=?`).get(command.id).n, 1);
  }

  {
    const sqlite = database();
    const artwork = seedArtwork(sqlite, 'complete-update');
    const membership = seedMembership(sqlite, artwork, 'complete-update', {state: 'CHANGES_REQUIRED'});
    addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1));
    const command = authoringCommand({
      suffix: 'complete-update', artwork, membershipId: membership.id, action: 'UPDATE',
      expectedVersion: membership.version, expectedHash: membership.hash,
      targetHash: 'v'.repeat(64), slug: 'complete-update-next'
    });
    sqlite.exec('BEGIN');
    insertAuthoringCommand(sqlite, command);
    sqlite.prepare(`UPDATE catalog_memberships
      SET storefront_slug=?,public_title='Updated membership',approval_ref=NULL,
          content_version=?,content_hash=?,updated_at=?
      WHERE id=?`).run(
      command.slug, command.targetVersion, command.targetHash, command.createdAt, membership.id
    );
    sqlite.prepare('DELETE FROM catalog_membership_media WHERE membership_id=?').run(membership.id);
    const updated = {...membership, slug: command.slug, version: command.targetVersion, hash: command.targetHash};
    addMembershipMedia(sqlite, updated, artwork.assets, {version: command.targetVersion});
    insertAuthoringEvent(sqlite, command);
    sqlite.exec('COMMIT');

    assert.deepEqual(
      {...sqlite.prepare(`SELECT storefront_slug,publication_state,approval_ref,content_version,content_hash
        FROM catalog_memberships WHERE id=?`).get(membership.id)},
      {
        storefront_slug: command.slug,
        publication_state: 'CHANGES_REQUIRED',
        approval_ref: null,
        content_version: 2,
        content_hash: command.targetHash
      }
    );
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_media
      WHERE membership_id=? AND content_version=2 AND approval_ref IS NULL`).get(membership.id).n, 2);
  }
});

test('0009 completion rejects invalid final membership/media state and rolls the whole authoring batch back', () => {
  const scenarios = [
    {
      name: 'zero media',
      add(_sqlite, _membership, _artwork, _command) {}
    },
    {
      name: 'no primary media',
      add(sqlite, membership, artwork, command) {
        addMembershipMedia(sqlite, membership, artwork.assets, {version: command.targetVersion, primary: false});
      }
    },
    {
      name: 'noncontiguous sort order',
      add(sqlite, membership, artwork, command) {
        addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {
          version: command.targetVersion, firstSort: 1
        });
      }
    },
    {
      name: 'wrong media content version',
      add(sqlite, membership, artwork, command) {
        addMembershipMedia(sqlite, membership, artwork.assets, {version: command.targetVersion + 1});
      }
    },
    {
      name: 'pre-approved media',
      add(sqlite, membership, artwork, command) {
        addMembershipMedia(sqlite, membership, artwork.assets, {
          version: command.targetVersion, approval: 'premature-approval'
        });
      }
    },
    {
      name: 'asset outside current revision',
      add(sqlite, membership, artwork, command) {
        const asset = addReadyAsset(sqlite, artwork.artwork, 'not-current');
        addMembershipMedia(sqlite, membership, [asset], {version: command.targetVersion});
      }
    },
    {
      name: 'asset not ready',
      add(sqlite, membership, artwork, command) {
        sqlite.prepare(`UPDATE catalog_media_assets SET state='failed' WHERE id=?`).run(artwork.assets[0]);
        addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {version: command.targetVersion});
      }
    },
    {
      name: 'archived current head',
      add(sqlite, membership, artwork, command) {
        sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=1700000999 WHERE artwork_id=?')
          .run(artwork.artwork);
        addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {version: command.targetVersion});
      }
    },
    {
      name: 'membership target hash mismatch',
      add(sqlite, membership, artwork, command) {
        sqlite.prepare(`UPDATE catalog_memberships SET content_hash=? WHERE id=?`)
          .run('z'.repeat(64), membership.id);
        addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {version: command.targetVersion});
      }
    },
    {
      name: 'membership approval must be null',
      add(sqlite, membership, artwork, command) {
        sqlite.prepare(`UPDATE catalog_memberships SET approval_ref='premature-approval' WHERE id=?`)
          .run(membership.id);
        addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {version: command.targetVersion});
      }
    }
  ];

  for (const scenario of scenarios) {
    const sqlite = database();
    const suffix = `invalid-${scenario.name.replaceAll(' ', '-')}`;
    const artwork = seedArtwork(sqlite, suffix);
    const command = authoringCommand({suffix, artwork});
    assert.throws(() => {
      sqlite.exec('BEGIN');
      insertAuthoringCommand(sqlite, command);
      const membership = insertMembershipFromCommand(sqlite, command);
      scenario.add(sqlite, membership, artwork, command);
      insertAuthoringEvent(sqlite, command);
      sqlite.exec('COMMIT');
    }, /MEMBERSHIP_AUTHORING_COMPLETION_INVALID/, scenario.name);
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_authoring_commands
      WHERE id=?`).get(command.id).n, 0, `${scenario.name}: command rollback`);
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_memberships
      WHERE id=?`).get(command.membershipId).n, 0, `${scenario.name}: membership rollback`);
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_media
      WHERE membership_id=?`).get(command.membershipId).n, 0, `${scenario.name}: media rollback`);
    assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_authoring_events
      WHERE command_id=?`).get(command.id).n, 0, `${scenario.name}: event rollback`);
  }
});

test('0009 command and completion evidence is immutable and changed same-ID inserts conflict', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'immutable-authoring');
  const command = authoringCommand({suffix: 'immutable-authoring', artwork});
  completeCreate(sqlite, command, artwork.assets.slice(0, 1));

  assert.throws(
    () => sqlite.prepare(`UPDATE catalog_membership_authoring_commands SET actor_subject='changed-owner' WHERE id=?`)
      .run(command.id),
    /MEMBERSHIP_AUTHORING_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare('DELETE FROM catalog_membership_authoring_commands WHERE id=?').run(command.id),
    /MEMBERSHIP_AUTHORING_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare(`UPDATE catalog_membership_authoring_events SET actor_subject='changed-owner' WHERE id=?`)
      .run(command.id),
    /MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.prepare('DELETE FROM catalog_membership_authoring_events WHERE id=?').run(command.id),
    /MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE/
  );
  assert.throws(
    () => insertAuthoringCommand(sqlite, {...command, requestHash: 'x'.repeat(64)}),
    /MEMBERSHIP_AUTHORING_REQUEST_CONFLICT/
  );
  assert.throws(
    () => insertAuthoringEvent(sqlite, command, {targetHash: 'x'.repeat(64)}),
    /MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE/
  );
});

test('0009 APPROVE stamps every exact media row before creating the immutable binding and event', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'approve-stamp');
  const authorCommand = authoringCommand({suffix: 'approve-stamp', artwork});
  const membership = completeCreate(sqlite, authorCommand, artwork.assets);

  transition(sqlite, {
    id: 'submit-approve-stamp', requestHash: 's'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: membership.version, expectedHash: membership.hash,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW',
    revision: artwork.revision, revisionHash: artwork.revisionHash
  });
  sqlite.exec(`CREATE TRIGGER test_binding_observes_approved_media
    BEFORE INSERT ON catalog_membership_revision_bindings
    WHEN NEW.approval_command_id='approve-approve-stamp'
     AND EXISTS (
      SELECT 1 FROM catalog_membership_media mm
      WHERE mm.membership_id=NEW.membership_id
       AND (
        mm.content_version<>NEW.membership_content_version
        OR mm.approval_ref IS NOT 'shared-approval-reference'
       )
     )
    BEGIN
     SELECT RAISE(ABORT,'BINDING_SAW_UNAPPROVED_MEDIA');
    END;`);

  transition(sqlite, {
    id: 'approve-approve-stamp', requestHash: 'a'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: membership.version, expectedHash: membership.hash,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    revision: artwork.revision, revisionHash: artwork.revisionHash,
    note: 'Reviewer approved this exact membership content', approval: 'shared-approval-reference',
    createdAt: 1700000200
  });

  assert.deepEqual(
    {...sqlite.prepare(`SELECT publication_state,approval_ref FROM catalog_memberships WHERE id=?`)
      .get(membership.id)},
    {publication_state: 'APPROVED', approval_ref: 'shared-approval-reference'}
  );
  assert.deepEqual(
    sqlite.prepare(`SELECT approval_ref,content_version FROM catalog_membership_media
      WHERE membership_id=? ORDER BY sort_order`).all(membership.id).map((row) => ({...row})),
    [
      {approval_ref: 'shared-approval-reference', content_version: 1},
      {approval_ref: 'shared-approval-reference', content_version: 1}
    ]
  );
  assert.deepEqual(
    {...sqlite.prepare(`SELECT approval_command_id,membership_content_version,membership_content_hash
      FROM catalog_membership_revision_bindings WHERE membership_id=?`).get(membership.id)},
    {
      approval_command_id: 'approve-approve-stamp',
      membership_content_version: 1,
      membership_content_hash: membership.hash
    }
  );
  assert.deepEqual(
    {...sqlite.prepare(`SELECT command_id,to_state,approval_ref
      FROM catalog_membership_transition_events WHERE command_id='approve-approve-stamp'`).get()},
    {
      command_id: 'approve-approve-stamp',
      to_state: 'APPROVED',
      approval_ref: 'shared-approval-reference'
    }
  );
});

test('0009 APPROVE rejects a wrong-version media row and rolls command, media, membership, binding, and event back', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'approve-wrong-version');
  const membership = seedMembership(sqlite, artwork, 'approve-wrong-version');
  addMembershipMedia(sqlite, membership, artwork.assets.slice(0, 1), {version: 1});
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref,content_version
    ) VALUES(?,?,?,'Wrong version',1,0,NULL,2)`).run(
    'wrong-version-media-row', membership.id, artwork.assets[1]
  );
  transition(sqlite, {
    id: 'submit-wrong-version', requestHash: 's'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW',
    revision: artwork.revision, revisionHash: artwork.revisionHash
  });
  const before = transitionSnapshot(sqlite, membership.id, 'approve-wrong-version');

  assert.throws(() => transition(sqlite, {
    id: 'approve-wrong-version', requestHash: 'a'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    revision: artwork.revision, revisionHash: artwork.revisionHash,
    note: 'This approval must fail on the mixed media version', approval: 'wrong-version-approval'
  }), /MEMBERSHIP_MEDIA_APPROVAL_FAILED/);

  assert.deepEqual(transitionSnapshot(sqlite, membership.id, 'approve-wrong-version'), before);
  assert.equal(before.membership.publication_state, 'CONTENT_REVIEW');
  assert.deepEqual(before.media.map((row) => row.approval_ref), [null, null]);
});

test('0009 downstream event failure atomically restores media and membership and removes binding and command', () => {
  const sqlite = database();
  const artwork = seedArtwork(sqlite, 'approve-event-failure');
  const authorCommand = authoringCommand({suffix: 'approve-event-failure', artwork});
  const membership = completeCreate(sqlite, authorCommand, artwork.assets);
  transition(sqlite, {
    id: 'submit-event-failure', requestHash: 's'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
    expectedState: 'DRAFT', targetState: 'CONTENT_REVIEW', action: 'SUBMIT_REVIEW',
    revision: artwork.revision, revisionHash: artwork.revisionHash
  });
  sqlite.exec(`CREATE TRIGGER test_force_transition_event_failure
    BEFORE INSERT ON catalog_membership_transition_events
    WHEN NEW.command_id='approve-event-failure'
    BEGIN
     SELECT RAISE(ABORT,'FORCED_TRANSITION_EVENT_FAILURE');
    END;`);
  const before = transitionSnapshot(sqlite, membership.id, 'approve-event-failure');

  assert.throws(() => transition(sqlite, {
    id: 'approve-event-failure', requestHash: 'a'.repeat(64), membershipId: membership.id,
    storefront: membership.storefront, expectedVersion: 1, expectedHash: membership.hash,
    expectedState: 'CONTENT_REVIEW', targetState: 'APPROVED', action: 'APPROVE',
    revision: artwork.revision, revisionHash: artwork.revisionHash,
    note: 'Force a failure after binding insertion', approval: 'event-failure-approval'
  }), /FORCED_TRANSITION_EVENT_FAILURE/);

  assert.deepEqual(transitionSnapshot(sqlite, membership.id, 'approve-event-failure'), before);
});

test('level-7 schema readiness uses the post-replacement sentinel and repairs a partial 0009', async () => {
  const sqlite = database(8);
  const beforeReplacement = migrationSql['0009_storefront_membership_authoring.sql']
    .split('DROP TRIGGER IF EXISTS catalog_membership_transition_apply;')[0];
  sqlite.exec(beforeReplacement);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name='catalog_membership_authoring_schema_v1'`).get().n, 0);
  const oldApply = sqlite.prepare(`SELECT sql FROM sqlite_master
    WHERE type='trigger' AND name='catalog_membership_transition_apply'`).get().sql;
  assert.doesNotMatch(oldApply, /UPDATE catalog_membership_media/);

  resetSchemaReadinessForTest();
  const schemas = migrationNames.slice(2).map((name) => migrationSql[name]);
  await ensureSchema(d1(sqlite), ...schemas);
  const sentinel = sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name='catalog_membership_authoring_schema_v1'`).get().n;
  const repairedApply = sqlite.prepare(`SELECT sql FROM sqlite_master
    WHERE type='trigger' AND name='catalog_membership_transition_apply'`).get().sql;
  assert.equal(sentinel, 1);
  assert.match(repairedApply, /UPDATE catalog_membership_media/);
  assert.match(repairedApply, /MEMBERSHIP_MEDIA_APPROVAL_FAILED/);
  assert.doesNotThrow(() => sqlite.exec(d1MigrationScript(migrationSql['0009_storefront_membership_authoring.sql'])));
  resetSchemaReadinessForTest();
});
