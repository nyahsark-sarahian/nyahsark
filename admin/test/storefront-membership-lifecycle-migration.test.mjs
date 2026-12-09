import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';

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

function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

function seedMembership(sqlite, suffix, {state = 'DRAFT', bound = false, withMedia = false} = {}) {
  const artwork = `lifecycle-artwork-${suffix}`;
  const revision = `lifecycle-revision-${suffix}`;
  const membership = `lifecycle-member-${suffix}`;
  const media = `lifecycle-media-${suffix}`;
  const stable = bound ? 'art-001' : `lifecycle-${suffix}`;
  const revisionHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'r')}r`.padEnd(64, 'r').slice(0, 64);
  const contentHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'm')}m`.padEnd(64, 'm').slice(0, 64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,'{}',?,'lifecycle-test')`).run(revision, artwork, `Lifecycle ${suffix}`, revisionHash);
  if (withMedia) {
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
      VALUES(?,?,0,1,?)`).run(revision, media, `Lifecycle ${suffix}`);
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash
    ) VALUES(?,?,?,?,?, '',?,0,'en','ltr',?,1,?)`).run(
    membership,
    artwork,
    CATHOLIC_STOREFRONT_ID,
    `lifecycle-${suffix}`,
    `Lifecycle ${suffix}`,
    state,
    bound ? 'legacy-catholic-baseline-v1' : null,
    contentHash
  );
  if (withMedia) {
    sqlite.prepare(`INSERT INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
      ) VALUES(?,?,?,?,'en','ltr',0,1,'lifecycle-media-approval',1)`).run(
      `lifecycle-membership-media-${suffix}`,
      membership,
      media,
      `Lifecycle ${suffix}`
    );
  }
  if (bound) {
    sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
      VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
      artwork,
      JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: contentHash})
    );
    sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
        membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
        membership_content_version,membership_content_hash,approval_command_id,approved_at
      ) VALUES(?,?,?,?,1,?,NULL,1700000000)`).run(
      membership,
      CATHOLIC_STOREFRONT_ID,
      revision,
      revisionHash,
      contentHash
    );
  }
  return {artwork, revision, membership, media, contentHash, revisionHash};
}

function lifecycle(sqlite, fixture, {
  id,
  action,
  expectedState,
  targetState,
  contentHash = fixture.contentHash,
  createdAt = 1700000000
}) {
  return sqlite.prepare(`INSERT INTO catalog_membership_lifecycle_commands(
      id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      expected_state,target_state,action,actor_subject,note,created_at
    ) VALUES(?,?,?,?,1,?,?,?,?,?,?,?)`).run(
    id,
    id[0].repeat(64),
    fixture.membership,
    CATHOLIC_STOREFRONT_ID,
    contentHash,
    expectedState,
    targetState,
    action,
    'owner-subject-0001',
    `Owner lifecycle note for ${action.toLowerCase()}.`,
    createdAt
  );
}

test('0010 archives every nonarchived state and restores unbound memberships to private DRAFT', () => {
  const sqlite = openDatabase();
  const states = ['DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED'];
  for (const [index, state] of states.entries()) {
    const fixture = seedMembership(sqlite, `state-${index}`, {state});
    lifecycle(sqlite, fixture, {
      id: `lifecycle-archive-state-${index}`,
      action: 'ARCHIVE',
      expectedState: state,
      targetState: 'ARCHIVED',
      createdAt: 1700000000 + index
    });
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'ARCHIVED');
    lifecycle(sqlite, fixture, {
      id: `lifecycle-restore-state-${index}`,
      action: 'RESTORE',
      expectedState: 'ARCHIVED',
      targetState: 'DRAFT',
      createdAt: 1700000100 + index
    });
    assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'DRAFT');
  }
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_events').get().n, states.length * 2);
});

test('0010 restores bound membership to UNPUBLISHED without changing sealed content, media, binding, slug, or history', () => {
  const sqlite = openDatabase();
  const fixture = seedMembership(sqlite, 'bound', {state: 'PUBLISHED', bound: true, withMedia: true});
  const before = sqlite.prepare(`SELECT storefront_slug,public_title,public_description,content_version,
      content_hash,approval_ref,published_at FROM catalog_memberships WHERE id=?`).get(fixture.membership);
  const mediaBefore = sqlite.prepare('SELECT * FROM catalog_membership_media WHERE membership_id=?').get(fixture.membership);
  lifecycle(sqlite, fixture, {
    id: 'lifecycle-archive-bound', action: 'ARCHIVE', expectedState: 'PUBLISHED', targetState: 'ARCHIVED'
  });
  lifecycle(sqlite, fixture, {
    id: 'lifecycle-restore-bound', action: 'RESTORE', expectedState: 'ARCHIVED', targetState: 'UNPUBLISHED', createdAt: 1700000001
  });
  const after = sqlite.prepare(`SELECT storefront_slug,public_title,public_description,content_version,
      content_hash,approval_ref,published_at,publication_state FROM catalog_memberships WHERE id=?`).get(fixture.membership);
  assert.deepEqual({...after}, {...before, publication_state: 'UNPUBLISHED'});
  assert.deepEqual(
    {...sqlite.prepare('SELECT * FROM catalog_membership_media WHERE membership_id=?').get(fixture.membership)},
    {...mediaBefore}
  );
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(fixture.membership).n, 1);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES('lifecycle-member-slug-takeover',?,?,'lifecycle-bound','Other','',
      'DRAFT',0,'en','ltr',1,?)`).run(fixture.artwork, CATHOLIC_STOREFRONT_ID, 'z'.repeat(64)), /UNIQUE/);
});

test('0010 rejects illegal targets, stale context, direct state writes, and preserves atomicity', () => {
  const sqlite = openDatabase();
  const draft = seedMembership(sqlite, 'negative-draft');
  assert.throws(() => lifecycle(sqlite, draft, {
    id: 'lifecycle-restore-draft', action: 'RESTORE', expectedState: 'DRAFT', targetState: 'DRAFT'
  }));
  assert.throws(() => lifecycle(sqlite, draft, {
    id: 'lifecycle-stale-hash', action: 'ARCHIVE', expectedState: 'DRAFT', targetState: 'ARCHIVED', contentHash: 'z'.repeat(64)
  }), /MEMBERSHIP_LIFECYCLE_CONTEXT/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_memberships SET publication_state='ARCHIVED' WHERE id=?").run(draft.membership), /MEMBERSHIP_STATE_TRANSITION_REQUIRED/);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands').get().n, 0);

  lifecycle(sqlite, draft, {
    id: 'lifecycle-archive-negative', action: 'ARCHIVE', expectedState: 'DRAFT', targetState: 'ARCHIVED'
  });
  assert.throws(() => lifecycle(sqlite, draft, {
    id: 'lifecycle-archive-again', action: 'ARCHIVE', expectedState: 'ARCHIVED', targetState: 'ARCHIVED'
  }));
  assert.throws(() => lifecycle(sqlite, draft, {
    id: 'lifecycle-wrong-restore-target', action: 'RESTORE', expectedState: 'ARCHIVED', targetState: 'UNPUBLISHED'
  }), /MEMBERSHIP_LIFECYCLE_CONTEXT/);

  const rollback = seedMembership(sqlite, 'event-rollback');
  sqlite.exec(`CREATE TRIGGER lifecycle_test_event_failure BEFORE INSERT ON catalog_membership_lifecycle_events
    BEGIN SELECT RAISE(ABORT,'LIFECYCLE_TEST_EVENT_FAILURE'); END;`);
  assert.throws(() => lifecycle(sqlite, rollback, {
    id: 'lifecycle-event-rollback', action: 'ARCHIVE', expectedState: 'DRAFT', targetState: 'ARCHIVED'
  }), /LIFECYCLE_TEST_EVENT_FAILURE/);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(rollback.membership).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE id=?').get('lifecycle-event-rollback').n, 0);
});

test('0010 audit rows are immutable, forged events fail, and archive does not require a live artwork head', () => {
  const sqlite = openDatabase();
  const fixture = seedMembership(sqlite, 'immutable');
  sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=1700000000 WHERE artwork_id=?').run(fixture.artwork);
  lifecycle(sqlite, fixture, {
    id: 'lifecycle-archive-immutable', action: 'ARCHIVE', expectedState: 'DRAFT', targetState: 'ARCHIVED'
  });
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_lifecycle_commands SET note='Different audit note' WHERE id='lifecycle-archive-immutable'").run(), /IMMUTABLE/);
  assert.throws(() => sqlite.prepare("DELETE FROM catalog_membership_lifecycle_commands WHERE id='lifecycle-archive-immutable'").run(), /IMMUTABLE/);
  assert.throws(() => sqlite.prepare("UPDATE catalog_membership_lifecycle_events SET note='Different audit note' WHERE id='lifecycle-archive-immutable'").run(), /IMMUTABLE/);
  assert.throws(() => sqlite.prepare("DELETE FROM catalog_membership_lifecycle_events WHERE id='lifecycle-archive-immutable'").run(), /IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT INTO catalog_membership_lifecycle_events(
      id,command_id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
      from_state,to_state,action,actor_subject,note,created_at
    ) VALUES('lifecycle-forged-event','lifecycle-forged-command',?, ?,?,1,?,'DRAFT','ARCHIVED','ARCHIVE',
      'owner-subject-0001','Forged lifecycle event.',1700000000)`).run(
    'f'.repeat(64), fixture.membership, CATHOLIC_STOREFRONT_ID, fixture.contentHash
  ));
});

test('schema repair reapplies 0010 last and preserves the 0009 media-approval publication trigger', async () => {
  const sqlite = openDatabase();
  const schemas = migrationNames.slice(2).map((name) => migrationSql[name]);
  sqlite.exec('DROP TRIGGER commerce_hebrew_membership_requires_approval');
  resetSchemaReadinessForTest();
  await ensureSchema(d1(sqlite), ...schemas);
  const stateGuard = sqlite.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='catalog_membership_state_transition_guard'").get().sql;
  const publicationApply = sqlite.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='catalog_membership_transition_apply'").get().sql;
  assert.match(stateGuard, /catalog_membership_lifecycle_commands/);
  assert.match(publicationApply, /UPDATE catalog_membership_media/);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='catalog_membership_lifecycle_schema_v1'").get().n, 1);
  resetSchemaReadinessForTest();
});
