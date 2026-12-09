import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {executeStorefrontMembershipAuthoring} from '../src/storefront-membership-authoring-service.js';
import {executeStorefrontPublicationCommand} from '../src/storefront-publication-service.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

const migrationNames = [
  '0001_legacy_inventory.sql', '0002_private_image_objects.sql', '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql', '0005_listing_compliance.sql', '0006_ai_governance.sql',
  '0007_storefront_attribution.sql', '0008_storefront_publication_workflow.sql',
  '0009_storefront_membership_authoring.sql'
];
const migrations = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
const OWNER = Object.freeze({subject: 'owner-subject-authoring', ownerSubject: 'owner-subject-authoring'});

function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const migration of migrations) sqlite.exec(migration);
  sqlite.exec('PRAGMA foreign_keys=ON');
  const wrap = (sql, values = []) => ({
    sql,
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

const digest = (value) => createHash('sha256').update(value).digest('hex');

function seedPublished(sqlite, suffix = 'base', {
  assetCount = 3, revisionHash = digest(`revision:${suffix}`), saleReady = false
} = {}) {
  const artwork = `authoring-artwork-${suffix}`;
  const revision = `authoring-revision-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, `authoring-stable-${suffix}`);
  const snapshot = saleReady
    ? {
      title: `Published ${suffix}`,
      description: `Published description ${suffix}`,
      offered_for_sale: true,
      base_price_cents: 2500,
      width_eighths: 80,
      height_eighths: 96
    }
    : {};
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,description,base_price_cents,width_eighths,height_eighths,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,?,?,?,?,?,?,?, 'authoring-test')`).run(
    revision,
    artwork,
    `Published ${suffix}`,
    `Published description ${suffix}`,
    saleReady ? 2500 : null,
    saleReady ? 80 : null,
    saleReady ? 96 : null,
    saleReady ? 1 : 0,
    JSON.stringify(snapshot),
    revisionHash
  );
  const assets = [];
  for (let index = 0; index < assetCount; index += 1) {
    const asset = `authoring-asset-${suffix}-${index}`;
    assets.push(asset);
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(asset, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
      VALUES(?,?,?,?,?)`).run(revision, asset, index, index === 0 ? 1 : 0, `Published ${suffix} ${index}`);
  }
  if (saleReady) {
    const packing = `authoring-pack-${suffix}`;
    const configuration = `authoring-cfg-${suffix}`;
    sqlite.prepare(`INSERT INTO catalog_packing_profiles(
        id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit
      ) VALUES(?,'Authoring box',12,10,3,'in',16,'oz')`).run(packing);
    sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configuration, artwork);
    sqlite.prepare(`INSERT INTO catalog_revision_configurations(
        revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
      ) VALUES(?,?,'Artwork',1,0,?,0)`).run(revision, configuration, packing);
    sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,3)').run(artwork);
  }
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  return {artwork, revision, revisionHash, assets};
}

function createInput(fixture, suffix = 'base', overrides = {}) {
  return {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    action: 'CREATE',
    requestId: `authoring-request-${suffix}`,
    artworkId: fixture.artwork,
    storefrontSlug: `devotional-${suffix}`,
    publicTitle: 'Madonna and Child',
    publicDescription: 'A public devotional description.',
    taxonomyLabel: 'Devotional art',
    offeredForSale: false,
    locale: 'en-US',
    direction: 'ltr',
    media: [{
      mediaAssetId: fixture.assets[0],
      altText: 'Madonna and Child',
      locale: 'en-US',
      direction: 'ltr',
      sortOrder: 0,
      isPrimary: true
    }],
    ...overrides
  };
}

function updateInput(created, source, suffix = 'update', overrides = {}) {
  const {artworkId: ignored, ...fields} = source;
  return {
    ...fields,
    action: 'UPDATE',
    requestId: `authoring-request-${suffix}`,
    membershipId: created.membership_id,
    expectedContentVersion: created.content_version,
    expectedContentHash: created.content_hash,
    ...overrides
  };
}

function status(error, expected) {
  return error?.status === expected;
}

function count(sqlite, table) {
  return Number(sqlite.prepare(`SELECT count(*) AS n FROM ${table}`).get().n);
}

async function publishStep(DB, fixture, created, action, expectedState, suffix, extra = {}) {
  return executeStorefrontPublicationCommand(DB, {
    storefrontKey: created.storefront_key,
    membershipId: created.membership_id,
    action,
    expectedState,
    expectedContentVersion: created.content_version,
    expectedContentHash: created.content_hash,
    artworkRevisionId: fixture.revision,
    artworkRevisionHash: fixture.revisionHash,
    requestId: `publication-${suffix}`,
    ...extra
  }, OWNER);
}

test('owner creates divergent Catholic and Hebrew drafts for the same published artwork', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'dual');
  const catholicInput = createInput(fixture, 'catholic');
  const hebrewInput = createInput(fixture, 'hebrew', {
    storefrontKey: 'HEBREW_JEWISH',
    storefrontSlug: 'yerushalayim-art',
    publicTitle: 'ירושלים — ייִדישע קונסט',
    publicDescription: 'תיאור פומבי ליצירה יהודית.',
    taxonomyLabel: 'אמנות יהודית',
    locale: 'yi',
    direction: 'rtl',
    media: [{
      mediaAssetId: fixture.assets[0],
      altText: 'ירושלים אין קונסט',
      locale: 'yi',
      direction: 'rtl',
      sortOrder: 0,
      isPrimary: true
    }]
  });
  const catholic = await executeStorefrontMembershipAuthoring(DB, catholicInput, OWNER);
  const hebrew = await executeStorefrontMembershipAuthoring(DB, hebrewInput, OWNER);

  assert.notEqual(catholic.membership_id, hebrew.membership_id);
  assert.notEqual(catholic.content_hash, hebrew.content_hash);
  assert.equal(catholic.content_hash.length, 64);
  assert.equal(hebrew.content_hash.length, 64);
  assert.equal(count(sqlite, 'catalog_memberships'), 2);
  const rows = sqlite.prepare(`SELECT storefront_id,publication_state,approval_ref,public_title
    FROM catalog_memberships ORDER BY storefront_id`).all();
  assert.deepEqual(rows.map((row) => row.storefront_id), [CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID]);
  assert.ok(rows.every((row) => row.publication_state === 'DRAFT' && row.approval_ref === null));
  assert.equal(rows[1].public_title, hebrewInput.publicTitle);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 2);
  assert.equal(count(sqlite, 'catalog_membership_authoring_events'), 2);
  for (const result of [catholic, hebrew]) {
    const serialized = JSON.stringify(result);
    for (const forbidden of ['approval_ref', 'request_hash', 'actor_subject', 'command_id', 'reviewer']) {
      assert.equal(serialized.includes(forbidden), false);
    }
  }
});

test('updates never infer a membership across storefront boundaries', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'scope');
  const source = createInput(fixture, 'scope');
  const created = await executeStorefrontMembershipAuthoring(DB, source, OWNER);
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, updateInput(created, source, 'scope-cross', {
      storefrontKey: 'HEBREW_JEWISH',
      publicTitle: 'Cross-store mutation'
    }), OWNER),
    (error) => status(error, 404)
  );
  assert.equal(sqlite.prepare('SELECT public_title FROM catalog_memberships WHERE id=?').get(created.membership_id).public_title, source.publicTitle);
  assert.equal(count(sqlite, 'catalog_membership_authoring_events'), 1);
});

test('only ready same-artwork assets on the current published revision are eligible', async () => {
  const cases = [];
  {
    const state = openDatabase();
    const fixture = seedPublished(state.sqlite, 'asset-wrong');
    const other = seedPublished(state.sqlite, 'asset-other');
    cases.push({state, fixture, mediaAssetId: other.assets[0]});
  }
  {
    const state = openDatabase();
    const fixture = seedPublished(state.sqlite, 'asset-failed');
    state.sqlite.prepare("UPDATE catalog_media_assets SET state='failed' WHERE id=?").run(fixture.assets[0]);
    cases.push({state, fixture, mediaAssetId: fixture.assets[0]});
  }
  {
    const state = openDatabase();
    const fixture = seedPublished(state.sqlite, 'asset-old');
    const detached = 'authoring-asset-detached-current';
    state.sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
      VALUES(?,?,'managed','image/webp','ready')`).run(detached, fixture.artwork);
    cases.push({state, fixture, mediaAssetId: detached});
  }
  for (const [index, {state, fixture, mediaAssetId}] of cases.entries()) {
    const input = createInput(fixture, `asset-case-${index}`);
    input.media[0].mediaAssetId = mediaAssetId;
    await assert.rejects(
      () => executeStorefrontMembershipAuthoring(state.DB, input, OWNER),
      (error) => status(error, 422)
    );
    assert.equal(count(state.sqlite, 'catalog_memberships'), 0);
    assert.equal(count(state.sqlite, 'catalog_membership_authoring_commands'), 0);
  }
});

test('media manifests require one primary, unique assets, and contiguous unique order', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'media-rules');
  const base = createInput(fixture, 'media-rules');
  const second = {
    mediaAssetId: fixture.assets[1], altText: 'Second', locale: 'en-US', direction: 'ltr',
    sortOrder: 1, isPrimary: false
  };
  const invalidMedia = [
    [],
    [base.media[0], second, {...second, mediaAssetId: fixture.assets[2], sortOrder: 2},
      {...second, mediaAssetId: 'authoring-asset-extra-three', sortOrder: 3},
      {...second, mediaAssetId: 'authoring-asset-extra-four', sortOrder: 4}],
    [{...base.media[0], isPrimary: false}],
    [base.media[0], {...second, isPrimary: true}],
    [base.media[0], {...second, mediaAssetId: fixture.assets[0]}],
    [base.media[0], {...second, sortOrder: 2}],
    [base.media[0], {...second, sortOrder: 0}],
    [{...base.media[0], approvalRef: 'client-approval-forbidden'}]
  ];
  for (const [index, media] of invalidMedia.entries()) {
    await assert.rejects(
      () => executeStorefrontMembershipAuthoring(DB, {
        ...base,
        requestId: `authoring-invalid-media-${index}`,
        media
      }, OWNER),
      (error) => status(error, 400)
    );
  }
  assert.equal(count(sqlite, 'catalog_memberships'), 0);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 0);
});

async function contentHashFor(mutator = () => {}, options = {}) {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'hash-authority', {
    revisionHash: options.revisionHash ?? digest('revision:hash-authority'),
    saleReady: options.saleReady === true
  });
  const input = createInput(fixture, options.requestSuffix ?? 'hash-authority', {
    media: [
      {
        mediaAssetId: fixture.assets[0], altText: 'Primary', locale: 'en-US', direction: 'ltr',
        sortOrder: 0, isPrimary: true
      },
      {
        mediaAssetId: fixture.assets[1], altText: 'Secondary', locale: 'en-US', direction: 'ltr',
        sortOrder: 1, isPrimary: false
      }
    ]
  });
  mutator(input, fixture);
  return (await executeStorefrontMembershipAuthoring(DB, input, OWNER)).content_hash;
}

test('canonical content hashes are stable and sensitive to every public draft field and media fact', async () => {
  const base = await contentHashFor();
  const stable = await contentHashFor((input) => { input.requestId = 'authoring-request-hash-retry-other'; });
  assert.equal(stable, base, 'request and generated row ids are not content');
  const mutations = [
    {mutate: (input) => { input.storefrontKey = 'HEBREW_JEWISH'; }},
    {mutate: (input) => { input.storefrontSlug = 'changed-slug'; }},
    {mutate: (input) => { input.publicTitle = 'Changed public title'; }},
    {mutate: (input) => { input.publicDescription = 'Changed public description'; }},
    {mutate: (input) => { input.taxonomyLabel = 'Changed taxonomy'; }},
    {mutate: (input) => { input.offeredForSale = true; }, saleReady: true},
    {mutate: (input) => { input.locale = 'fr'; }},
    {mutate: (input) => { input.direction = 'rtl'; }},
    {mutate: (input, fixture) => { input.media[1].mediaAssetId = fixture.assets[2]; }},
    {mutate: (input) => { input.media[1].altText = 'Changed alternate text'; }},
    {mutate: (input) => { input.media[1].locale = 'fr'; }},
    {mutate: (input) => { input.media[1].direction = 'rtl'; }},
    {mutate: (input) => {
      input.media[0].sortOrder = 1;
      input.media[1].sortOrder = 0;
    }},
    {mutate: (input) => {
      input.media[0].isPrimary = false;
      input.media[1].isPrimary = true;
    }}
  ];
  for (const [index, mutation] of mutations.entries()) {
    assert.notEqual(
      await contentHashFor(mutation.mutate, {
        requestSuffix: `hash-field-${index}`,
        saleReady: mutation.saleReady === true
      }),
      base,
      `mutation ${index}`
    );
  }
  const revisionChanged = await contentHashFor(() => {}, {revisionHash: digest('a different published revision hash')});
  assert.notEqual(revisionChanged, base, 'published revision authority participates in the hash');
});

test('client-owned state, hashes, approvals, identities, prices, inventory, and payment fields are forbidden', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'forbidden');
  const base = createInput(fixture, 'forbidden');
  const forbiddenFields = [
    ['contentHash', 'a'.repeat(64)],
    ['approvalRef', 'approval-client-owned'],
    ['publicationState', 'PUBLISHED'],
    ['storefrontId', CATHOLIC_STOREFRONT_ID],
    ['actorSubject', OWNER.subject],
    ['priceCents', 100],
    ['inventory', 1],
    ['paymentStatus', 'paid'],
    ['membershipId', 'client-membership-forbidden']
  ];
  for (const [index, [field, value]] of forbiddenFields.entries()) {
    await assert.rejects(
      () => executeStorefrontMembershipAuthoring(DB, {
        ...base,
        requestId: `authoring-forbidden-${index}`,
        [field]: value
      }, OWNER),
      (error) => status(error, 400)
    );
  }
  assert.equal(count(sqlite, 'catalog_memberships'), 0);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 0);
});

test('exact request replay returns the original membership and changed request reuse conflicts', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'replay');
  const input = createInput(fixture, 'replay');
  const firstResult = await executeStorefrontMembershipAuthoring(DB, input, OWNER);
  const replay = await executeStorefrontMembershipAuthoring(DB, structuredClone(input), OWNER);
  assert.deepEqual({...replay, idempotent: false}, firstResult);
  assert.equal(replay.idempotent, true);
  assert.equal(firstResult.idempotent, false);
  assert.equal(count(sqlite, 'catalog_memberships'), 1);
  assert.equal(count(sqlite, 'catalog_membership_media'), 1);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 1);
  assert.equal(count(sqlite, 'catalog_membership_authoring_events'), 1);
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, {...input, publicTitle: 'Changed retry'}, OWNER),
    (error) => status(error, 409)
  );
  assert.equal(count(sqlite, 'catalog_memberships'), 1);
});

test('updates use exact version/hash CAS and replace media at exactly the next version', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'update');
  const source = createInput(fixture, 'update-create');
  const created = await executeStorefrontMembershipAuthoring(DB, source, OWNER);
  const update = updateInput(created, source, 'update-success', {
    publicTitle: 'Updated public title',
    media: [{
      mediaAssetId: fixture.assets[1], altText: 'Replacement image', locale: 'en-US', direction: 'ltr',
      sortOrder: 0, isPrimary: true
    }]
  });
  const updated = await executeStorefrontMembershipAuthoring(DB, update, OWNER);
  assert.equal(updated.membership_id, created.membership_id);
  assert.equal(updated.content_version, 2);
  assert.notEqual(updated.content_hash, created.content_hash);
  const membership = sqlite.prepare(`SELECT publication_state,approval_ref,content_version,content_hash,public_title
    FROM catalog_memberships WHERE id=?`).get(created.membership_id);
  assert.deepEqual({...membership}, {
    publication_state: 'DRAFT', approval_ref: null, content_version: 2,
    content_hash: updated.content_hash, public_title: update.publicTitle
  });
  const media = sqlite.prepare(`SELECT media_asset_id,approval_ref,content_version FROM catalog_membership_media
    WHERE membership_id=?`).all(created.membership_id);
  assert.deepEqual(media.map((row) => ({...row})), [
    {media_asset_id: fixture.assets[1], approval_ref: null, content_version: 2}
  ]);
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, {...update, requestId: 'authoring-request-stale-update'}, OWNER),
    (error) => status(error, 409)
  );
  assert.equal(count(sqlite, 'catalog_membership_authoring_events'), 2);
});

test('CHANGES_REQUIRED remains editable while reviewed and bound memberships fail closed', async () => {
  const {sqlite, DB} = openDatabase();
  const changesFixture = seedPublished(sqlite, 'changes');
  const changesSource = createInput(changesFixture, 'changes-create');
  const changesCreated = await executeStorefrontMembershipAuthoring(DB, changesSource, OWNER);
  await publishStep(DB, changesFixture, changesCreated, 'SUBMIT_REVIEW', 'DRAFT', 'changes-submit');
  await publishStep(DB, changesFixture, changesCreated, 'CHANGES_REQUIRED', 'CONTENT_REVIEW', 'changes-review', {
    note: 'Please revise the storefront description.'
  });
  const revised = await executeStorefrontMembershipAuthoring(DB, updateInput(changesCreated, changesSource, 'changes-author', {
    publicDescription: 'The owner revised this public description.'
  }), OWNER);
  assert.equal(revised.content_version, 2);
  assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?')
    .get(changesCreated.membership_id).publication_state, 'CHANGES_REQUIRED');

  const boundFixture = seedPublished(sqlite, 'bound');
  const boundSource = createInput(boundFixture, 'bound-create');
  const boundCreated = await executeStorefrontMembershipAuthoring(DB, boundSource, OWNER);
  await publishStep(DB, boundFixture, boundCreated, 'SUBMIT_REVIEW', 'DRAFT', 'bound-submit');
  await publishStep(DB, boundFixture, boundCreated, 'APPROVE', 'CONTENT_REVIEW', 'bound-approve', {
    note: 'Reviewed and approved the complete storefront draft.',
    approvalRef: 'authoring-approval-bound'
  });
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM catalog_membership_revision_bindings
    WHERE membership_id=?`).get(boundCreated.membership_id).n, 1);
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, updateInput(boundCreated, boundSource, 'bound-denied', {
      publicTitle: 'A forbidden bound edit'
    }), OWNER),
    (error) => status(error, 409)
  );
});

test('completion failure rolls the command, membership, media, and event back atomically', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'rollback');
  sqlite.exec(`CREATE TRIGGER force_authoring_completion_failure
    BEFORE INSERT ON catalog_membership_authoring_events
    BEGIN SELECT RAISE(ROLLBACK,'PRIVATE_FORCED_SQL_FAILURE'); END;`);
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, createInput(fixture, 'rollback'), OWNER),
    (error) => error?.status === 500
      && error.message === 'Membership authoring command could not be completed'
      && !error.message.includes('PRIVATE_FORCED_SQL_FAILURE')
  );
  assert.equal(count(sqlite, 'catalog_memberships'), 0);
  assert.equal(count(sqlite, 'catalog_membership_media'), 0);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 0);
  assert.equal(count(sqlite, 'catalog_membership_authoring_events'), 0);
});

test('legitimate Hebrew and Yiddish survive while controls and all Bidi_Control characters are rejected', async () => {
  const accepted = openDatabase();
  const acceptedFixture = seedPublished(accepted.sqlite, 'unicode-accepted');
  const acceptedInput = createInput(acceptedFixture, 'unicode-accepted', {
    storefrontKey: 'HEBREW_JEWISH',
    publicTitle: 'שלום ייִדיש עברית',
    publicDescription: 'אַ לעגיטימער באַשרײַבונג בעברית.',
    taxonomyLabel: 'אמנות יהודית',
    locale: 'yi', direction: 'rtl',
    media: [{mediaAssetId: acceptedFixture.assets[0], altText: 'שלום ייִדיש', locale: 'yi',
      direction: 'rtl', sortOrder: 0, isPrimary: true}]
  });
  const result = await executeStorefrontMembershipAuthoring(accepted.DB, acceptedInput, OWNER);
  assert.equal(result.public_title, acceptedInput.publicTitle);
  const unsafeCharacters = [
    '\u061c', '\u200e', '\u200f', '\u202a', '\u202b', '\u202c', '\u202d', '\u202e',
    '\u2066', '\u2067', '\u2068', '\u2069', '\u0000', '\u000a', '\u009f'
  ];
  for (const [index, character] of unsafeCharacters.entries()) {
    const state = openDatabase();
    const fixture = seedPublished(state.sqlite, `unicode-${index}`);
    await assert.rejects(
      () => executeStorefrontMembershipAuthoring(state.DB, createInput(fixture, `unicode-${index}`, {
        publicTitle: `Safe${character}unsafe`
      }), OWNER),
      (error) => status(error, 400)
    );
  }
});

test('actions and command fields must be own exact data properties', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'own-properties');
  const base = createInput(fixture, 'own-properties');
  const inherited = Object.assign(Object.create({action: 'CREATE'}), Object.fromEntries(
    Object.entries(base).filter(([key]) => key !== 'action')
  ));
  for (const [index, input] of [
    {...base, action: null}, {...base, action: 7}, {...base, action: 'constructor'}, inherited
  ].entries()) {
    if (Object.getPrototypeOf(input) === Object.prototype) input.requestId = `authoring-own-${index}`;
    await assert.rejects(() => executeStorefrontMembershipAuthoring(DB, input, OWNER), (error) => status(error, 400));
  }
  const accessor = {...base, requestId: 'authoring-own-accessor'};
  Object.defineProperty(accessor, 'action', {enumerable: true, get() { return 'CREATE'; }});
  await assert.rejects(() => executeStorefrontMembershipAuthoring(DB, accessor, OWNER), (error) => status(error, 400));
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 0);
});

test('the direct service is owner-only and requires atomic database batching', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'owner-only');
  const input = createInput(fixture, 'owner-only');
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, input, {
      subject: 'delegated-editor-subject', ownerSubject: OWNER.ownerSubject
    }),
    (error) => status(error, 403)
  );
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring({prepare: DB.prepare}, input, OWNER),
    (error) => error?.status === 500 && error.message === 'Atomic membership authoring database is unavailable'
  );
  assert.equal(count(sqlite, 'catalog_memberships'), 0);
  assert.equal(count(sqlite, 'catalog_membership_authoring_commands'), 0);
});

test('display-only published revisions cannot be authored as offered for sale', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'sale-display');
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, createInput(fixture, 'sale-display', {
      offeredForSale: true
    }), OWNER),
    (error) => status(error, 422)
      && error.message === 'Membership cannot be offered for sale until the published revision is sale-ready'
  );
  assert.equal(count(sqlite, 'catalog_memberships'), 0);
});

test('Hebrew/Jewish memberships cannot be authored as offered for sale even with sale fields', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'sale-hebrew', {saleReady: true});
  await assert.rejects(
    () => executeStorefrontMembershipAuthoring(DB, createInput(fixture, 'sale-hebrew', {
      storefrontKey: 'HEBREW_JEWISH',
      storefrontSlug: 'hebrew-display-membership',
      publicTitle: 'ירושלים',
      locale: 'he',
      direction: 'rtl',
      offeredForSale: true
    }), OWNER),
    (error) => status(error, 422)
      && error.message === 'Hebrew/Jewish memberships cannot be offered for sale'
  );
  const display = await executeStorefrontMembershipAuthoring(DB, createInput(fixture, 'sale-hebrew-display', {
    storefrontKey: 'HEBREW_JEWISH',
    storefrontSlug: 'hebrew-display-membership',
    publicTitle: 'ירושלים',
    locale: 'he',
    direction: 'rtl',
    offeredForSale: false
  }), OWNER);
  assert.equal(display.offered_for_sale, false);
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?')
    .get(display.membership_id).offered_for_sale, 0);
});

test('Catholic memberships may be offered only when the published revision is sale-ready', async () => {
  const {sqlite, DB} = openDatabase();
  const fixture = seedPublished(sqlite, 'sale-catholic', {saleReady: true});
  const created = await executeStorefrontMembershipAuthoring(DB, createInput(fixture, 'sale-catholic', {
    offeredForSale: true
  }), OWNER);
  assert.equal(created.offered_for_sale, true);
  assert.equal(sqlite.prepare('SELECT offered_for_sale FROM catalog_memberships WHERE id=?')
    .get(created.membership_id).offered_for_sale, 1);
});
