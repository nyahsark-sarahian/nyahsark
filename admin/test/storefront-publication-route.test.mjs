import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {executeStorefrontMembershipSeo} = await import('../src/storefront-membership-seo-service.js');

const ADMIN_ORIGIN = 'https://thearkadmin.nyahsark.com';
const STORE_ORIGIN = 'https://nyahsark.com';
const SUPABASE_URL = 'https://nyahsark-publication-route.supabase.co';
const OWNER_SUBJECT = '11111111-2222-4333-8444-555555555555';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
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
          const output = [];
          for (const statement of statements) output.push(await statement.run());
          sqlite.exec('COMMIT');
          return output;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      },
      async exec(sql) { sqlite.exec(sql); return {count: 0}; }
    }
  };
}

function tokenFor(subject) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  return `${encode({alg: 'HS256', typ: 'JWT'})}.${encode({
    iss: `${SUPABASE_URL}/auth/v1`,
    sub: subject,
    aud: 'authenticated',
    role: 'authenticated',
    aal: 'aal1',
    exp: now + 600,
    amr: [{method: 'password', timestamp: now}]
  })}.${encode({ok: true})}`;
}

function environment(DB, overrides = {}) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: STORE_ORIGIN,
    ADMIN_ORIGIN,
    SUPABASE_URL: `${SUPABASE_URL}/`,
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_publication_route_test',
    SARAH_AUTH_SUB: OWNER_SUBJECT,
    DB,
    ...overrides
  };
}

function harness() {
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
  return database();
}

async function call(DB, path, {
  method = 'POST',
  origin = ADMIN_ORIGIN,
  originHeader = ADMIN_ORIGIN,
  token = tokenFor(OWNER_SUBJECT),
  body,
  rawBody,
  contentType = 'application/json',
  env = {}
} = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (originHeader != null) headers.Origin = originHeader;
  if (contentType != null) headers['Content-Type'] = contentType;
  const payload = rawBody !== undefined ? rawBody : body === undefined ? undefined : JSON.stringify(body);
  const response = await entrypoint.default.fetch(
    new Request(origin + path, {method, headers, body: method === 'GET' || method === 'HEAD' ? undefined : payload}),
    environment(DB, env)
  );
  let responseBody;
  try { responseBody = await response.json(); } catch { responseBody = null; }
  return {response, body: responseBody};
}

async function initialize(DB) {
  const response = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {
    method: 'GET',
    originHeader: null,
    contentType: null
  });
  assert.equal(response.response.status, 200);
}

function baselineContext(sqlite, stableId = 'art-001') {
  return sqlite.prepare(`SELECT m.id AS membership_id,m.publication_state,m.content_version,m.content_hash,
      h.published_revision_id AS revision_id,r.content_hash AS revision_hash,
      sh.seo_version,sh.seo_hash
    FROM catalog_memberships m
    JOIN catalog_artworks a ON a.id=m.artwork_id
    JOIN catalog_artwork_heads h ON h.artwork_id=a.id
    JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
    JOIN catalog_membership_seo_heads sh ON sh.membership_id=m.id
    WHERE a.stable_id=?`).get(stableId);
}

function route(storefront, membershipId) {
  return `/api/admin/storefronts/${storefront}/memberships/${membershipId}/publication-commands`;
}

function command(context, action, requestId, extra = {}) {
  return {
    request_id: requestId,
    action,
    expected_state: context.publication_state,
    expected_content_version: Number(context.content_version),
    expected_content_hash: context.content_hash,
    expected_seo_version: context.seo_version == null ? null : Number(context.seo_version),
    expected_seo_hash: context.seo_hash ?? null,
    artwork_revision_id: context.revision_id,
    artwork_revision_hash: context.revision_hash,
    ...extra
  };
}

async function seedMembership(sqlite, DB, suffix, {storefrontId = CATHOLIC_STOREFRONT_ID} = {}) {
  const artwork = `route-artwork-${suffix}`;
  const revision = `route-revision-${suffix}`;
  const media = `route-media-${suffix}`;
  const membership = `route-member-${suffix}`;
  const revisionHash = `${suffix.replace(/[^A-Za-z0-9]/g, 'a')}r`.padEnd(64, 'r').slice(0, 64);
  const contentHash = createHash('sha256').update(`route-membership-${suffix}`).digest('hex');
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `route-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,?,?,'route-test')`).run(
    revision,
    artwork,
    `Route ${suffix}`,
    JSON.stringify({offered_for_sale: false}),
    revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(media, artwork);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revision, media, `Route ${suffix}`);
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
    `route-${suffix}`,
    `Route ${suffix}`,
    `Description ${suffix}`,
    contentHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
    ) VALUES(?,?,?,?,'en','ltr',0,1,'media-approval-route',1)`).run(
    `route-membership-media-${suffix}`,
    membership,
    media,
    `Route ${suffix}`
  );
  const seo = await executeStorefrontMembershipSeo(DB, {
    storefrontKey: storefrontId === CATHOLIC_STOREFRONT_ID ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId: membership,
    requestId: `route-seo-${suffix}`,
    expectedMembershipContentVersion: 1,
    expectedMembershipContentHash: contentHash,
    expectedSeoVersion: null,
    expectedSeoHash: null,
    seoTitle: `Route ${suffix} SEO`,
    metaDescription: `Description ${suffix}`,
    note: 'Publication route SEO fixture.'
  }, {subject: OWNER_SUBJECT, ownerSubject: OWNER_SUBJECT});
  return {artwork, revision, membership, revisionHash, contentHash, storefrontId, seoVersion: seo.seo_version, seoHash: seo.seo_hash};
}

function fixtureContext(fixture, state = 'DRAFT') {
  return {
    membership_id: fixture.membership,
    publication_state: state,
    content_version: 1,
    content_hash: fixture.contentHash,
    seo_version: fixture.seoVersion,
    seo_hash: fixture.seoHash,
    revision_id: fixture.revision,
    revision_hash: fixture.revisionHash
  };
}

async function step(DB, fixture, storefront, action, state, requestId, extra = {}, env = {}) {
  return call(DB, route(storefront, fixture.membership), {
    body: command(fixtureContext(fixture, state), action, requestId, extra),
    env
  });
}

function commandCounts(sqlite, membershipId) {
  return {
    commands: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_commands WHERE membership_id=?').get(membershipId).n,
    events: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_transition_events WHERE membership_id=?').get(membershipId).n
  };
}

function republishCounts(sqlite, membershipId) {
  return {
    commands: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_commands WHERE membership_id=?').get(membershipId).n,
    events: sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_republish_events WHERE membership_id=?').get(membershipId).n
  };
}

function assertPrivateHeaders(response) {
  assert.equal(response.headers.get('cache-control'), 'private, no-store, no-transform');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
}

test('owner-only publication command routes are fixed, bounded, and fail closed', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input?.url || input);
    if (!url.startsWith(`${SUPABASE_URL}/auth/v1/user`)) throw new Error(`Unexpected auth request ${url}`);
    const header = init?.headers?.get?.('authorization') || init?.headers?.Authorization || '';
    const subject = JSON.parse(Buffer.from(String(header).replace(/^Bearer /, '').split('.')[1], 'base64url').toString()).sub;
    return new Response(JSON.stringify({
      id: subject,
      email_confirmed_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:01.000Z',
      is_anonymous: false
    }), {status: 200, headers: {'Content-Type': 'application/json'}});
  };
  try {
    await t.test('owner unpublishes and explicitly republishes with exact safe replay', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const context = baselineContext(sqlite);
      const path = route('catholic-christian', context.membership_id);
      const body = command(context, 'UNPUBLISH', 'route-command-unpublish-0001', {
        note: 'Owner intentionally withdrew this local listing.'
      });
      const first = await call(DB, path, {body});
      assert.equal(first.response.status, 201);
      assertPrivateHeaders(first.response);
      assert.deepEqual(Object.keys(first.body).sort(), [
        'action','artwork_revision_id','command_id','content_version','created_at','from_state',
        'idempotent','membership_id','seo_version','storefront_key','to_state'
      ]);
      assert.equal(first.body.to_state, 'UNPUBLISHED');
      assert.equal(first.body.idempotent, false);
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(context.membership_id).publication_state, 'UNPUBLISHED');
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 1, events: 1});

      const replay = await call(DB, path, {body});
      assert.equal(replay.response.status, 200);
      assert.equal(replay.body.idempotent, true);
      assert.equal(replay.body.command_id, first.body.command_id);
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 1, events: 1});

      const conflict = await call(DB, path, {body: {...body, note: 'A different withdrawal request.'}});
      assert.equal(conflict.response.status, 409);
      assertPrivateHeaders(conflict.response);
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 1, events: 1});

      const republishBody = {
        ...body,
        request_id: 'route-command-republish-0001',
        action: 'REPUBLISH',
        expected_state: 'UNPUBLISHED',
        note: 'Owner reviewed this exact republication.'
      };
      const republished = await call(DB, path, {body: republishBody});
      assert.equal(republished.response.status, 201);
      assert.equal(republished.body.action, 'REPUBLISH');
      assert.equal(republished.body.to_state, 'PUBLISHED');
      assert.equal(republished.body.idempotent, false);
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(context.membership_id).publication_state, 'PUBLISHED');
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 1, events: 1});
      assert.deepEqual(republishCounts(sqlite, context.membership_id), {commands: 1, events: 1});
      const republishReplay = await call(DB, path, {body: republishBody});
      assert.equal(republishReplay.response.status, 200);
      assert.equal(republishReplay.body.idempotent, true);
      assert.deepEqual(republishCounts(sqlite, context.membership_id), {commands: 1, events: 1});

      const serialized = JSON.stringify([first.body, replay.body, conflict.body, republished.body, republishReplay.body]);
      for (const forbidden of ['approval_ref','note','request_hash','content_hash','artwork_revision_hash','actor_subject','permission']) {
        assert.equal(serialized.includes(forbidden), false, forbidden);
      }
    });

    await t.test('Hebrew route is canonical and wrong-store is indistinguishable from missing', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const hebrew = await seedMembership(sqlite, DB, 'hebrew', {storefrontId: HEBREW_STOREFRONT_ID});
      const submitted = await step(DB, hebrew, 'hebrew-jewish', 'SUBMIT_REVIEW', 'DRAFT', 'route-command-hebrew-submit');
      assert.equal(submitted.response.status, 201);
      assert.equal(submitted.body.storefront_key, 'HEBREW_JEWISH');
      assert.equal(submitted.body.to_state, 'CONTENT_REVIEW');

      const wrong = await call(DB, route('catholic-christian', hebrew.membership), {
        body: command(fixtureContext(hebrew, 'CONTENT_REVIEW'), 'APPROVE', 'route-command-wrong-store', {
          note: 'This route must not reveal the membership.', approval_ref: 'route-approval-reference'
        })
      });
      const missing = await call(DB, route('catholic-christian', 'route-member-missing'), {
        body: command(fixtureContext({...hebrew, membership: 'route-member-missing'}, 'CONTENT_REVIEW'), 'APPROVE', 'route-command-missing', {
          note: 'This route must not reveal the membership.', approval_ref: 'route-approval-reference'
        })
      });
      assert.equal(wrong.response.status, 404);
      assert.equal(missing.response.status, 404);
      assert.deepEqual(wrong.body, missing.body);
      assert.deepEqual(commandCounts(sqlite, hebrew.membership), {commands: 1, events: 1});
    });

    await t.test('HTTP remains owner-only and same-origin despite reviewer grants', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const context = baselineContext(sqlite, 'art-002');
      const path = route('catholic-christian', context.membership_id);
      const body = command(context, 'UNPUBLISH', 'route-command-auth-boundary');
      const anonymous = await call(DB, path, {body, token: null});
      assert.equal(anonymous.response.status, 401);
      const otherSubject = 'other-reviewer-subject-0001';
      sqlite.prepare(`INSERT INTO commerce_storefront_grants(id,account_subject,storefront_id,permission)
        VALUES('route-reviewer-grant-0001',?,?,'content_reviewer')`).run(otherSubject, CATHOLIC_STOREFRONT_ID);
      const other = await call(DB, path, {body, token: tokenFor(otherSubject)});
      assert.equal(other.response.status, 401);
      const missingOrigin = await call(DB, path, {body, originHeader: null});
      assert.equal(missingOrigin.response.status, 403);
      const foreignOrigin = await call(DB, path, {body, originHeader: STORE_ORIGIN});
      assert.equal(foreignOrigin.response.status, 403);
      const storefrontHost = await call(DB, path, {body, origin: STORE_ORIGIN, originHeader: STORE_ORIGIN});
      assert.equal(storefrontHost.response.status, 404);
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 0, events: 0});
    });

    await t.test('near routes, body authority, and malformed inputs create no command', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const context = baselineContext(sqlite, 'art-003');
      const validPath = route('catholic-christian', context.membership_id);
      const validBody = command(context, 'UNPUBLISH', 'route-command-validation-0001');
      for (const path of [
        `/api/admin/storefronts/catholic/memberships/${context.membership_id}/publication-commands`,
        `/api/admin/storefronts/CATHOLIC_CHRISTIAN/memberships/${context.membership_id}/publication-commands`,
        `/api/v1/admin/storefronts/catholic-christian/memberships/${context.membership_id}/publication-commands`,
        `${validPath}/`,
        `${validPath}/extra`,
        `/api/admin/storefronts/catholic-christian/memberships/${context.membership_id}%2Fextra/publication-commands`,
        '/api/admin/storefronts/catholic-christian/memberships/short/publication-commands',
        `/api/admin/storefronts/catholic-christian/memberships/${'a'.repeat(81)}/publication-commands`,
        '/api/admin/storefronts/catholic-christian/memberships/route%20member-invalid/publication-commands',
        `${validPath}?storefront=hebrew-jewish`,
        `${validPath}?`
      ]) {
        const denied = await call(DB, path, {body: validBody});
        assert.equal(denied.response.status, 404, path);
      }
      const wrongMethod = await call(DB, validPath, {method: 'GET', originHeader: null, contentType: null});
      assert.equal(wrongMethod.response.status, 404);

      for (const [label, body] of [
        ['unknown storefront', {...validBody, storefront_key: 'HEBREW_JEWISH'}],
        ['membership authority', {...validBody, membership_id: context.membership_id}],
        ['target authority', {...validBody, target_state: 'UNPUBLISHED'}],
        ['request hash authority', {...validBody, request_hash: 'x'.repeat(64)}],
        ['actor authority', {...validBody, actor_subject: OWNER_SUBJECT}],
        ['null', null],
        ['array', []],
        ['string', 'not an object']
      ]) {
        const denied = await call(DB, validPath, {body});
        assert.equal(denied.response.status, 400, label);
        assertPrivateHeaders(denied.response);
      }
      const invalidJson = await call(DB, validPath, {rawBody: '{', contentType: 'application/json'});
      assert.equal(invalidJson.response.status, 400);
      const wrongType = await call(DB, validPath, {rawBody: JSON.stringify(validBody), contentType: 'text/plain'});
      assert.equal(wrongType.response.status, 415);
      for (const contentType of ['application/jsonp', 'application/json-seq', 'application/json-malicious']) {
        const deceptiveType = await call(DB, validPath, {rawBody: JSON.stringify(validBody), contentType});
        assert.equal(deceptiveType.response.status, 415, contentType);
      }
      const oversized = await call(DB, validPath, {
        rawBody: JSON.stringify({...validBody, note: 'x'.repeat(17 * 1024)}),
        contentType: 'application/json'
      });
      assert.equal(oversized.response.status, 413);
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 0, events: 0});
    });

    await t.test('prototype-named publication actions return bounded validation failures without mutation', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const context = baselineContext(sqlite, 'art-004');
      const path = route('catholic-christian', context.membership_id);
      const base = command(context, 'UNPUBLISH', 'route-command-invalid-action-base');
      for (const [index, action] of ['constructor', 'toString', '__proto__'].entries()) {
        const denied = await call(DB, path, {
          body: {...base, action, request_id: `route-command-invalid-action-${index}`}
        });
        assert.equal(denied.response.status, 400, action);
        assertPrivateHeaders(denied.response);
      }
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(context.membership_id).publication_state, 'PUBLISHED');
      assert.deepEqual(commandCounts(sqlite, context.membership_id), {commands: 0, events: 0});
    });

    await t.test('stale optimistic context and archived heads have bounded atomic failures', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const fixture = await seedMembership(sqlite, DB, 'stale');
      const path = route('catholic-christian', fixture.membership);
      const base = command(fixtureContext(fixture), 'SUBMIT_REVIEW', 'route-command-stale-base');
      const cases = [
        {...base, request_id: 'route-command-stale-state', expected_state: 'CHANGES_REQUIRED'},
        {...base, request_id: 'route-command-stale-version', expected_content_version: 2},
        {...base, request_id: 'route-command-stale-hash', expected_content_hash: 'z'.repeat(64)},
        {...base, request_id: 'route-command-stale-revision', artwork_revision_id: 'route-revision-stale-other'},
        {...base, request_id: 'route-command-stale-revision-hash', artwork_revision_hash: 'y'.repeat(64)}
      ];
      for (const body of cases) {
        const denied = await call(DB, path, {body});
        assert.equal(denied.response.status, 409, body.request_id);
      }
      sqlite.prepare('UPDATE catalog_artwork_heads SET archived_at=unixepoch() WHERE artwork_id=?').run(fixture.artwork);
      const archived = await call(DB, path, {body: {...base, request_id: 'route-command-stale-archived'}});
      assert.equal(archived.response.status, 409);
      assert.deepEqual(commandCounts(sqlite, fixture.membership), {commands: 0, events: 0});
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state, 'DRAFT');
    });

    await t.test('calibration blocks publish before mutation but permits unpublish', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const publish = await seedMembership(sqlite, DB, 'calibration-publish');
      const withdraw = await seedMembership(sqlite, DB, 'calibration-withdraw');
      for (const [fixture, prefix, throughPublish] of [
        [publish, 'route-calibration-publish', false],
        [withdraw, 'route-calibration-withdraw', true]
      ]) {
        assert.equal((await step(DB, fixture, 'catholic-christian', 'SUBMIT_REVIEW', 'DRAFT', `${prefix}-submit`)).response.status, 201);
        assert.equal((await step(DB, fixture, 'catholic-christian', 'APPROVE', 'CONTENT_REVIEW', `${prefix}-approve`, {
          note: 'Owner reviewed the complete storefront projection.', approval_ref: `${prefix}-approval`
        })).response.status, 201);
        assert.equal((await step(DB, fixture, 'catholic-christian', 'CATALOG_APPROVE', 'APPROVED', `${prefix}-catalog`)).response.status, 201);
        if (throughPublish) {
          assert.equal((await step(DB, fixture, 'catholic-christian', 'PUBLISH', 'CATALOG_APPROVED', `${prefix}-publish`)).response.status, 201);
        }
      }
      sqlite.exec(readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8'));
      entrypoint.resetEntrypointReadinessForTest();
      const beforePublish = commandCounts(sqlite, publish.membership);
      const blocked = await step(DB, publish, 'catholic-christian', 'PUBLISH', 'CATALOG_APPROVED', 'route-calibration-blocked', {}, {
        CALIBRATION_MODE: 'yes'
      });
      assert.equal(blocked.response.status, 409);
      assert.equal(blocked.body.details.code, 'CALIBRATION_NO_PUBLISH');
      assert.deepEqual(commandCounts(sqlite, publish.membership), beforePublish);
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(publish.membership).publication_state, 'CATALOG_APPROVED');

      const allowed = await step(DB, withdraw, 'catholic-christian', 'UNPUBLISH', 'PUBLISHED', 'route-calibration-unpublish', {}, {
        CALIBRATION_MODE: 'yes'
      });
      assert.equal(allowed.response.status, 201);
      assert.equal(allowed.body.to_state, 'UNPUBLISHED');
      const republishBefore = republishCounts(sqlite, withdraw.membership);
      const republishBlocked = await step(DB, withdraw, 'catholic-christian', 'REPUBLISH', 'UNPUBLISHED', 'route-calibration-republish-blocked', {}, {
        CALIBRATION_MODE: 'yes'
      });
      assert.equal(republishBlocked.response.status, 409);
      assert.equal(republishBlocked.body.details.code, 'CALIBRATION_NO_PUBLISH');
      assert.deepEqual(republishCounts(sqlite, withdraw.membership), republishBefore);
      assert.equal(sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(withdraw.membership).publication_state, 'UNPUBLISHED');
    });

    const auth = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
    const admin = readFileSync(new URL('../ui/admin.js', import.meta.url), 'utf8');
    const html = readFileSync(new URL('../ui/admin.html', import.meta.url), 'utf8');
    const preview = readFileSync(new URL('../ui/storefront-preview.js', import.meta.url), 'utf8');
    assert.match(auth, /adminSubjects\(env\)/);
    assert.match(preview, /\/api\/admin\/storefronts\/catholic-christian\/memberships\//);
    assert.match(preview, /\/api\/admin\/storefronts\/hebrew-jewish\/memberships\//);
    assert.match(preview, /encodeURIComponent\(membershipId\)[\s\S]*?\/publication-commands/);
    const ownerWorkflowUi = `${html}\n${preview}\n${admin.slice(admin.indexOf('const storefrontPreview'), admin.indexOf("$('#catalog-controls')"))}`;
    assert.doesNotMatch(ownerWorkflowUi, /commerce_storefront_grants|SARAH_AUTH_SUB|claims\.sub|reviewer[_-](?:signin|login|email|subject)|grant[_-]reviewer/i);
    assert.doesNotMatch(html, /name=["'](?:role|reviewer|permission|subject)["']/i);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
