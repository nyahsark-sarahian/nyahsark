import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql','0002_private_image_objects.sql','0003_revisioned_catalog.sql',
  '0004_settings_commands.sql','0005_listing_compliance.sql','0006_ai_governance.sql',
  '0007_storefront_attribution.sql','0008_storefront_publication_workflow.sql'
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
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    run() {
      const result = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {sqlite, DB: {prepare(sql) { return wrap(sql); }}};
}

function seedMembership(sqlite, suffix, {
  storefrontId = CATHOLIC_STOREFRONT_ID,
  withMedia = true
} = {}) {
  const artwork = `service-artwork-${suffix}`;
  const revision = `service-revision-${suffix}`;
  const media = `service-media-${suffix}`;
  const membership = `service-member-${suffix}`;
  const revisionHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'a')}r`.padEnd(64, 'r').slice(0, 64);
  const contentHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'b')}m`.padEnd(64, 'm').slice(0, 64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `service-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,?,?,'service-test')`).run(
    revision,
    artwork,
    `Service ${suffix}`,
    JSON.stringify({offered_for_sale: false}),
    revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, media, `Service ${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',0,'en','ltr',1,?)`).run(
    membership,
    artwork,
    storefrontId,
    `service-${suffix}`,
    `Service ${suffix}`,
    `Description ${suffix}`,
    contentHash
  );
  if (withMedia) {
    sqlite.prepare(`INSERT INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
      ) VALUES(?,?,?,?,'en','ltr',0,1,'media-approval-service',1)`).run(
      `service-membership-media-${suffix}`,
      membership,
      media,
      `Service ${suffix}`
    );
  }
  return {artwork, revision, media, membership, revisionHash, contentHash, storefrontId};
}

function command(fixture, action, expectedState, requestId, extra = {}) {
  return {
    storefrontKey: fixture.storefrontId === CATHOLIC_STOREFRONT_ID ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId: fixture.membership,
    action,
    expectedState,
    expectedContentVersion: 1,
    expectedContentHash: fixture.contentHash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash,
    requestId,
    ...extra
  };
}

async function ownerStep(DB, fixture, action, expectedState, suffix, extra = {}) {
  return executeStorefrontPublicationCommand(
    DB,
    command(fixture, action, expectedState, `service-command-${suffix}`, extra),
    OWNER
  );
}

function grant(sqlite, subject, storefrontId, permission, suffix) {
  sqlite.prepare(`INSERT INTO commerce_storefront_grants(id,account_subject,storefront_id,permission)
    VALUES(?,?,?,?)`).run(`service-grant-${suffix}`, subject, storefrontId, permission);
}

function status(error, expected) {
  return error?.status === expected;
}

test('owner executes the complete display-only membership workflow without exposing approval data', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'owner');
  const submit = await ownerStep(DB, fixture, 'SUBMIT_REVIEW', 'DRAFT', 'owner-submit');
  const approve = await ownerStep(DB, fixture, 'APPROVE', 'CONTENT_REVIEW', 'owner-approve', {
    note: 'Reviewed storefront content and media.',
    approvalRef: 'owner-approval-reference'
  });
  const catalog = await ownerStep(DB, fixture, 'CATALOG_APPROVE', 'APPROVED', 'owner-catalog');
  const publish = await ownerStep(DB, fixture, 'PUBLISH', 'CATALOG_APPROVED', 'owner-publish');
  const unpublish = await ownerStep(DB, fixture, 'UNPUBLISH', 'PUBLISHED', 'owner-unpublish', {
    note: 'Owner intentionally withdrew this local listing.'
  });

  assert.deepEqual(
    [submit.to_state, approve.to_state, catalog.to_state, publish.to_state, unpublish.to_state],
    ['CONTENT_REVIEW', 'APPROVED', 'CATALOG_APPROVED', 'PUBLISHED', 'UNPUBLISHED']
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'UNPUBLISHED');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(fixture.membership).n, 5);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_revision_bindings WHERE membership_id=?').get(fixture.membership).n, 1);
  for (const result of [submit, approve, catalog, publish, unpublish]) {
    assert.equal('approval_ref' in result, false);
    assert.equal('request_hash' in result, false);
    assert.equal('note' in result, false);
  }
});

test('reviewer permissions are separated and grants stay exact-store scoped', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'grants');
  const editor = 'catalog-editor-subject';
  const reviewer = 'content-reviewer-subject';
  grant(sqlite, editor, CATHOLIC_STOREFRONT_ID, 'catalog_editor', 'editor');
  grant(sqlite, reviewer, CATHOLIC_STOREFRONT_ID, 'content_reviewer', 'reviewer');
  const editorActor = {subject: editor, ownerSubject: OWNER.ownerSubject};
  const reviewerActor = {subject: reviewer, ownerSubject: OWNER.ownerSubject};

  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(fixture, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-reviewer-submit'), reviewerActor),
    (error) => status(error, 403)
  );
  await executeStorefrontPublicationCommand(DB, command(fixture, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-editor-submit'), editorActor);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(fixture, 'APPROVE', 'CONTENT_REVIEW', 'service-command-editor-approve', {
      note: 'Editor may not approve this content.', approvalRef: 'approval-reference-editor'
    }), editorActor),
    (error) => status(error, 403)
  );
  await executeStorefrontPublicationCommand(DB, command(fixture, 'APPROVE', 'CONTENT_REVIEW', 'service-command-reviewer-approve', {
    note: 'Reviewer approved the local content.', approvalRef: 'approval-reference-reviewer'
  }), reviewerActor);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(fixture, 'CATALOG_APPROVE', 'APPROVED', 'service-command-reviewer-catalog'), reviewerActor),
    (error) => status(error, 403)
  );
  await executeStorefrontPublicationCommand(DB, command(fixture, 'CATALOG_APPROVE', 'APPROVED', 'service-command-editor-catalog'), editorActor);

  const hebrew = seedMembership(sqlite, 'hebrew-grant', {storefrontId: HEBREW_STOREFRONT_ID});
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(hebrew, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-hebrew-no-grant'), editorActor),
    (error) => status(error, 403)
  );
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {
      ...command(fixture, 'PUBLISH', 'CATALOG_APPROVED', 'service-command-wrong-store'),
      storefrontKey: 'HEBREW_JEWISH'
    }, editorActor),
    (error) => status(error, 404)
  );
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {
      ...command(fixture, 'PUBLISH', 'CATALOG_APPROVED', 'service-command-missing'),
      membershipId: 'service-member-missing'
    }, editorActor),
    (error) => status(error, 404)
  );
  const failingGrantDB = {
    prepare(sql) {
      if (sql.includes('FROM commerce_storefront_grants')) {
        return {bind() { return {first() { throw new Error('grant database unavailable'); }}; }};
      }
      return DB.prepare(sql);
    }
  };
  await assert.rejects(
    () => executeStorefrontPublicationCommand(
      failingGrantDB,
      command(hebrew, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-grant-database-failure'),
      editorActor
    ),
    (error) => error?.status === 500 && error?.message === 'Storefront authorization could not be verified'
  );
});

test('remaining review branches and publish controls use the declared permission split', async () => {
  const {sqlite, DB} = openDatabase();
  const editor = 'branch-editor-subject';
  const reviewer = 'branch-reviewer-subject';
  const editorActor = {subject: editor, ownerSubject: OWNER.ownerSubject};
  const reviewerActor = {subject: reviewer, ownerSubject: OWNER.ownerSubject};
  grant(sqlite, editor, CATHOLIC_STOREFRONT_ID, 'catalog_editor', 'branch-editor');
  grant(sqlite, reviewer, CATHOLIC_STOREFRONT_ID, 'content_reviewer', 'branch-reviewer');

  const changes = seedMembership(sqlite, 'changes-branch');
  await executeStorefrontPublicationCommand(DB, command(changes, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-changes-submit'), editorActor);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(changes, 'CHANGES_REQUIRED', 'CONTENT_REVIEW', 'service-command-changes-editor', {
      note: 'This action requires a content reviewer.'
    }), editorActor),
    (error) => status(error, 403)
  );
  await executeStorefrontPublicationCommand(DB, command(changes, 'CHANGES_REQUIRED', 'CONTENT_REVIEW', 'service-command-changes-reviewer', {
    note: 'Please revise the public description.'
  }), reviewerActor);
  await executeStorefrontPublicationCommand(DB, command(changes, 'SUBMIT_REVIEW', 'CHANGES_REQUIRED', 'service-command-changes-resubmit'), editorActor);

  const rejected = seedMembership(sqlite, 'reject-branch');
  await ownerStep(DB, rejected, 'SUBMIT_REVIEW', 'DRAFT', 'reject-submit');
  const rejection = await ownerStep(DB, rejected, 'REJECT', 'CONTENT_REVIEW', 'reject-owner', {
    note: 'Owner rejected this local storefront projection.'
  });
  assert.equal(rejection.to_state, 'REJECTED');

  const publish = seedMembership(sqlite, 'publish-grants');
  await executeStorefrontPublicationCommand(DB, command(publish, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-publish-submit'), editorActor);
  await executeStorefrontPublicationCommand(DB, command(publish, 'APPROVE', 'CONTENT_REVIEW', 'service-command-publish-approve', {
    note: 'Reviewer approved the complete projection.', approvalRef: 'branch-approval-reference'
  }), reviewerActor);
  await executeStorefrontPublicationCommand(DB, command(publish, 'CATALOG_APPROVE', 'APPROVED', 'service-command-publish-catalog'), editorActor);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, command(publish, 'PUBLISH', 'CATALOG_APPROVED', 'service-command-publish-reviewer'), reviewerActor),
    (error) => status(error, 403)
  );
  await executeStorefrontPublicationCommand(DB, command(publish, 'PUBLISH', 'CATALOG_APPROVED', 'service-command-publish-editor'), editorActor);
  await executeStorefrontPublicationCommand(DB, command(publish, 'UNPUBLISH', 'PUBLISHED', 'service-command-unpublish-editor'), editorActor);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(publish.membership).publication_state, 'UNPUBLISHED');
});

test('stale expected state, membership version/hash, and revision facts fail closed', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'stale');
  const cases = [
    {expectedState: 'CHANGES_REQUIRED'},
    {expectedContentVersion: 2},
    {expectedContentHash: 'z'.repeat(64)},
    {artworkRevisionId: 'service-revision-stale-other'},
    {artworkRevisionHash: 'y'.repeat(64)}
  ];
  for (const [index, change] of cases.entries()) {
    await assert.rejects(
      () => executeStorefrontPublicationCommand(DB, {
        ...command(fixture, 'SUBMIT_REVIEW', change.expectedState || 'DRAFT', `service-command-stale-${index}`),
        ...change
      }, OWNER),
      (error) => status(error, 409)
    );
  }
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(fixture.membership).n, 0);
});

test('publication actions reject inherited and unknown names without creating commands or events', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'invalid-action');
  const actions = ['constructor', 'toString', '__proto__', 'UNKNOWN_ACTION', null, 42];
  for (const [index, action] of actions.entries()) {
    await assert.rejects(
      () => executeStorefrontPublicationCommand(
        DB,
        command(fixture, action, 'DRAFT', `service-command-invalid-action-${index}`),
        OWNER
      ),
      (error) => error?.status === 400 && error?.message === 'Publication action is invalid'
    );
  }
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'DRAFT');
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(fixture.membership).n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(fixture.membership).n, 0);
});

test('validation rejects unsafe review data and readiness failures are bounded', async () => {
  const {sqlite, DB} = openDatabase();
  const noteBoundary = seedMembership(sqlite, 'note-boundary');
  for (let length = 1; length < 8; length += 1) {
    await assert.rejects(
      () => executeStorefrontPublicationCommand(DB, command(
        noteBoundary,
        'SUBMIT_REVIEW',
        'DRAFT',
        `service-command-note-${length}`,
        {note: 'n'.repeat(length)}
      ), OWNER),
      (error) => status(error, 400)
    );
  }
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_transition_commands
    WHERE membership_id=?`).get(noteBoundary.membership).n, 0);
  const noteBoundaryResult = await executeStorefrontPublicationCommand(DB, command(
    noteBoundary,
    'SUBMIT_REVIEW',
    'DRAFT',
    'service-command-note-eight',
    {note: '  12345678  '}
  ), OWNER);
  assert.equal(noteBoundaryResult.to_state, 'CONTENT_REVIEW');
  assert.equal(sqlite.prepare(`SELECT note FROM catalog_membership_transition_commands
    WHERE id='service-command-note-eight'`).get().note, '12345678');

  const fixture = seedMembership(sqlite, 'validation', {withMedia: false});
  await ownerStep(DB, fixture, 'SUBMIT_REVIEW', 'DRAFT', 'validation-submit');
  const base = command(fixture, 'APPROVE', 'CONTENT_REVIEW', 'service-command-validation-approve');
  for (const body of [
    base,
    {...base, note: 'A valid review note.', approvalRef: '1234567'},
    {...base, note: 'x'.repeat(2001), approvalRef: 'approval-reference-valid'},
    {...base, note: `Unsafe \u202e review`, approvalRef: 'approval-reference-valid'},
    {...base, note: 'A valid review note.', approvalRef: `approval\u202e-reference`}
  ]) {
    await assert.rejects(() => executeStorefrontPublicationCommand(DB, body, OWNER), (error) => status(error, 400));
  }
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...base, request_hash: 'x'.repeat(64)}, OWNER),
    (error) => status(error, 400)
  );
  await executeStorefrontPublicationCommand(DB, {
    ...base,
    note: '  abcdefgh  ',
    approvalRef: '  appr-008  '
  }, OWNER);
  const storedReview = sqlite.prepare(`SELECT note,approval_ref FROM catalog_membership_transition_commands
    WHERE id=?`).get(base.requestId);
  assert.equal(storedReview.note, 'abcdefgh');
  assert.equal(storedReview.approval_ref, 'appr-008');
  await assert.rejects(
    () => ownerStep(DB, fixture, 'CATALOG_APPROVE', 'APPROVED', 'validation-catalog'),
    (error) => status(error, 422)
  );
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'APPROVED');
});

test('identical request replay is idempotent and changed reuse is a bounded conflict', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedMembership(sqlite, 'replay');
  const body = command(fixture, 'SUBMIT_REVIEW', 'DRAFT', 'service-command-replay', {
    note: 'Submit this exact local revision for review.'
  });
  const first = await executeStorefrontPublicationCommand(DB, body, OWNER);
  const replay = await executeStorefrontPublicationCommand(DB, body, OWNER);
  assert.equal(first.idempotent, false);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.command_id, first.command_id);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE id=?').get(body.requestId).n, 1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE command_id=?').get(body.requestId).n, 1);
  assert.match(sqlite.prepare('SELECT request_hash FROM catalog_membership_transition_commands WHERE id=?').get(body.requestId).request_hash, /^[a-f0-9]{64}$/);
  await assert.rejects(
    () => executeStorefrontPublicationCommand(DB, {...body, note: 'A different command body.'}, OWNER),
    (error) => status(error, 409)
  );
});
