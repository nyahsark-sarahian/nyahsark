import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');

const ADMIN_ORIGIN = 'https://thearkadmin.nyahsark.com';
const STORE_ORIGIN = 'https://nyahsark.com';
const SUPABASE_URL = 'https://nyahsark-membership-authoring-route.supabase.co';
const OWNER_SUBJECT = '11111111-2222-4333-8444-555555555555';
const AUTH_SOURCE = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');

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
  return [
    encode({alg: 'HS256', typ: 'JWT'}),
    encode({
      iss: SUPABASE_URL + '/auth/v1',
      sub: subject,
      aud: 'authenticated',
      role: 'authenticated',
      aal: 'aal1',
      exp: now + 600,
      amr: [{method: 'password', timestamp: now}]
    }),
    encode({ok: true})
  ].join('.');
}

function environment(DB, overrides = {}) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: STORE_ORIGIN,
    ADMIN_ORIGIN,
    SUPABASE_URL: SUPABASE_URL + '/',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_membership_authoring_route_test',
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
  if (token) headers.Authorization = 'Bearer ' + token;
  if (originHeader != null) headers.Origin = originHeader;
  if (contentType != null) headers['Content-Type'] = contentType;
  const payload = rawBody !== undefined ? rawBody : body === undefined ? undefined : JSON.stringify(body);
  const response = await entrypoint.default.fetch(
    new Request(origin + path, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : payload
    }),
    environment(DB, env)
  );
  let responseBody;
  try { responseBody = await response.json(); } catch { responseBody = null; }
  return {response, body: responseBody};
}

async function initialize(DB) {
  const result = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {
    method: 'GET',
    originHeader: null,
    contentType: null
  });
  assert.equal(result.response.status, 200);
}

function seedAuthorableArtwork(sqlite, suffix, mediaCount = 2) {
  const artwork = 'author-artwork-' + suffix;
  const revision = 'author-revision-' + suffix;
  const revisionHash = ('revision-' + suffix).replace(/[^A-Za-z0-9]/g, 'r').padEnd(64, 'r').slice(0, 64);
  const media = [];
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artwork, 'author-' + suffix);
  sqlite.prepare(
    'INSERT INTO catalog_artwork_revisions(' +
    'id,artwork_id,revision_number,title,description,category,offered_for_sale,snapshot_json,content_hash,actor' +
    ') VALUES(?,?,1,?,?,?,0,?,?,?)'
  ).run(
    revision,
    artwork,
    'Authoring ' + suffix,
    'Published source revision for ' + suffix,
    'Devotional art',
    JSON.stringify({offered_for_sale: false}),
    revisionHash,
    'authoring-route-test'
  );
  for (let index = 0; index < mediaCount; index += 1) {
    const asset = 'author-media-' + suffix + '-' + index;
    media.push(asset);
    sqlite.prepare(
      "INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state) VALUES(?,?,'managed','image/webp','ready')"
    ).run(asset, artwork);
    sqlite.prepare(
      'INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text) VALUES(?,?,?,?,?)'
    ).run(revision, asset, index, index === 0 ? 1 : 0, 'Source image ' + (index + 1));
  }
  sqlite.prepare(
    'INSERT INTO catalog_artwork_heads(' +
    'artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version' +
    ') VALUES(?,?,?,?,1)'
  ).run(artwork, revision, revision, revision);
  return {artwork, revision, media};
}

function createPath(storefront) {
  return '/api/admin/storefronts/' + storefront + '/catalog-memberships';
}

function updatePath(storefront, membershipId) {
  return createPath(storefront) + '/' + membershipId;
}

function createBody(fixture, suffix) {
  return {
    request_id: 'author-request-create-' + suffix,
    artwork_id: fixture.artwork,
    storefront_slug: 'owner-authored-' + suffix,
    public_title: 'Owner Authored ' + suffix,
    public_description: 'A bounded storefront description for ' + suffix + '.',
    taxonomy_label: 'Devotional art',
    offered_for_sale: false,
    locale: 'en',
    direction: 'ltr',
    media: fixture.media.map((asset, index) => ({
      media_asset_id: asset,
      alt_text: 'Owner-authored image ' + (index + 1) + ' for ' + suffix,
      locale: 'en',
      direction: 'ltr',
      sort_order: index,
      is_primary: index === 0
    }))
  };
}

function updateBody(created, createRequest, suffix) {
  return {
    request_id: 'author-request-update-' + suffix,
    expected_content_version: created.content_version,
    expected_content_hash: created.content_hash,
    storefront_slug: createRequest.storefront_slug + '-updated',
    public_title: createRequest.public_title + ' Updated',
    public_description: createRequest.public_description + ' Updated by the owner.',
    taxonomy_label: createRequest.taxonomy_label,
    offered_for_sale: false,
    locale: 'en',
    direction: 'ltr',
    media: createRequest.media.map((item, index) => ({
      ...item,
      alt_text: item.alt_text + ' updated',
      sort_order: index,
      is_primary: index === 0
    }))
  };
}

function encodeFirstCharacter(value) {
  return '%' + value.charCodeAt(0).toString(16).padStart(2, '0') + value.slice(1);
}

function authoringCounts(sqlite, artworkId) {
  return {
    memberships: Number(sqlite.prepare(
      'SELECT count(*) AS n FROM catalog_memberships WHERE artwork_id=?'
    ).get(artworkId).n),
    media: Number(sqlite.prepare(
      'SELECT count(*) AS n FROM catalog_membership_media mm ' +
      'JOIN catalog_memberships m ON m.id=mm.membership_id WHERE m.artwork_id=?'
    ).get(artworkId).n),
    commands: Number(sqlite.prepare(
      'SELECT count(*) AS n FROM catalog_membership_authoring_commands WHERE artwork_id=?'
    ).get(artworkId).n),
    events: Number(sqlite.prepare(
      'SELECT count(*) AS n FROM catalog_membership_authoring_events WHERE artwork_id=?'
    ).get(artworkId).n)
  };
}

function assertPrivateHeaders(response) {
  assert.equal(response.headers.get('cache-control'), 'private, no-store, no-transform');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
}

function assertBoundedError(result, expectedStatus) {
  assert.equal(result.response.status, expectedStatus);
  assertPrivateHeaders(result.response);
  const serialized = JSON.stringify(result.body);
  assert.ok(serialized.length < 1600, serialized);
  assert.doesNotMatch(serialized, /sqlite|sql constraint|trigger|request_hash|actor_subject|approval_ref|stack|query/i);
}

function assertSanitizedSuccess(body) {
  assert.deepEqual(Object.keys(body).sort(), [
    'action',
    'artwork_id',
    'content_hash',
    'content_version',
    'direction',
    'idempotent',
    'locale',
    'media',
    'membership_id',
    'offered_for_sale',
    'public_description',
    'public_title',
    'storefront_key',
    'storefront_slug',
    'taxonomy_label'
  ]);
  assert.ok(Array.isArray(body.media));
  for (const item of body.media) {
    assert.deepEqual(Object.keys(item).sort(), [
      'alt_text',
      'direction',
      'is_primary',
      'locale',
      'media_asset_id',
      'sort_order'
    ]);
  }
  const serialized = JSON.stringify(body);
  assert.doesNotMatch(serialized, /approval|request_hash|request_id|actor|reviewer|permission|command_id|event_id/i);
}

test('owner-only storefront membership authoring HTTP routes are exact and fail closed', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input?.url || input);
    if (!url.startsWith(SUPABASE_URL + '/auth/v1/user')) {
      throw new Error('Unexpected auth request ' + url);
    }
    const supplied = init?.headers?.get?.('authorization') ||
      new Headers(init?.headers || {}).get('authorization') ||
      '';
    const token = String(supplied).replace(/^Bearer /, '');
    const subject = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).sub;
    return new Response(JSON.stringify({
      id: subject,
      email_confirmed_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:01.000Z',
      is_anonymous: false
    }), {status: 200, headers: {'Content-Type': 'application/json'}});
  };

  try {
    await t.test('both fixed stores support create/update and exact idempotent replay', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const contexts = {};
      for (const [storefront, storefrontKey, suffix] of [
        ['catholic-christian', 'CATHOLIC_CHRISTIAN', 'catholic-route'],
        ['hebrew-jewish', 'HEBREW_JEWISH', 'hebrew-route']
      ]) {
        const fixture = seedAuthorableArtwork(sqlite, suffix);
        const createRequest = createBody(fixture, suffix);
        const created = await call(DB, createPath(storefront), {body: createRequest});
        assert.equal(created.response.status, 201);
        assertPrivateHeaders(created.response);
        assertSanitizedSuccess(created.body);
        assert.equal(created.body.action, 'CREATE');
        assert.equal(created.body.storefront_key, storefrontKey);
        assert.equal(created.body.artwork_id, fixture.artwork);
        assert.equal(created.body.content_version, 1);
        assert.equal(created.body.idempotent, false);
        assert.match(created.body.membership_id, /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/);
        assert.match(created.body.content_hash, /^[a-f0-9]{64}$/);
        assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
          memberships: 1,
          media: fixture.media.length,
          commands: 1,
          events: 1
        });

        const createReplay = await call(DB, createPath(storefront), {body: createRequest});
        assert.equal(createReplay.response.status, 200);
        assertSanitizedSuccess(createReplay.body);
        assert.equal(createReplay.body.idempotent, true);
        assert.equal(createReplay.body.membership_id, created.body.membership_id);
        assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
          memberships: 1,
          media: fixture.media.length,
          commands: 1,
          events: 1
        });

        const updateRequest = updateBody(created.body, createRequest, suffix);
        const updated = await call(DB, updatePath(storefront, created.body.membership_id), {
          method: 'PUT',
          body: updateRequest
        });
        assert.equal(updated.response.status, 200);
        assertPrivateHeaders(updated.response);
        assertSanitizedSuccess(updated.body);
        assert.equal(updated.body.action, 'UPDATE');
        assert.equal(updated.body.storefront_key, storefrontKey);
        assert.equal(updated.body.content_version, 2);
        assert.equal(updated.body.idempotent, false);
        assert.notEqual(updated.body.content_hash, created.body.content_hash);

        const encodedReplay = await call(
          DB,
          updatePath(storefront, encodeFirstCharacter(created.body.membership_id)),
          {method: 'PUT', body: updateRequest}
        );
        assert.equal(encodedReplay.response.status, 200);
        assertSanitizedSuccess(encodedReplay.body);
        assert.equal(encodedReplay.body.idempotent, true);
        assert.equal(encodedReplay.body.membership_id, created.body.membership_id);
        assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
          memberships: 1,
          media: fixture.media.length,
          commands: 2,
          events: 2
        });
        const stored = sqlite.prepare(
          'SELECT publication_state,content_version,content_hash,approval_ref FROM catalog_memberships WHERE id=?'
        ).get(created.body.membership_id);
        assert.deepEqual({...stored}, {
          publication_state: 'DRAFT',
          content_version: 2,
          content_hash: updated.body.content_hash,
          approval_ref: null
        });
        contexts[storefront] = {fixture, created: created.body, updated: updated.body, updateRequest};
      }

      const hebrew = contexts['hebrew-jewish'];
      const wrongStoreBody = {
        ...hebrew.updateRequest,
        request_id: 'author-request-wrong-store-0001',
        expected_content_version: hebrew.updated.content_version,
        expected_content_hash: hebrew.updated.content_hash
      };
      const wrongStore = await call(
        DB,
        updatePath('catholic-christian', hebrew.created.membership_id),
        {method: 'PUT', body: wrongStoreBody}
      );
      const missing = await call(
        DB,
        updatePath('catholic-christian', 'author-membership-missing-0001'),
        {method: 'PUT', body: {...wrongStoreBody, request_id: 'author-request-missing-0001'}}
      );
      assertBoundedError(wrongStore, 404);
      assertBoundedError(missing, 404);
      assert.deepEqual(wrongStore.body, missing.body);
      assert.deepEqual(authoringCounts(sqlite, hebrew.fixture.artwork), {
        memberships: 1,
        media: hebrew.fixture.media.length,
        commands: 2,
        events: 2
      });

      const conflictingReplay = await call(DB, createPath('catholic-christian'), {
        body: {
          ...createBody(contexts['catholic-christian'].fixture, 'catholic-route'),
          public_title: 'A conflicting use of an existing request id'
        }
      });
      assertBoundedError(conflictingReplay, 409);
      assert.deepEqual(authoringCounts(sqlite, contexts['catholic-christian'].fixture.artwork), {
        memberships: 1,
        media: contexts['catholic-christian'].fixture.media.length,
        commands: 2,
        events: 2
      });
    });

    await t.test('near, mixed, prototype-named, encoded, queried, and wrong-method routes are not aliases', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const fixture = seedAuthorableArtwork(sqlite, 'route-boundary');
      const validPath = createPath('catholic-christian');
      const validBody = createBody(fixture, 'route-boundary');
      for (const path of [
        '/api/admin/storefronts/catholic/catalog-memberships',
        '/api/admin/storefronts/Catholic-Christian/catalog-memberships',
        '/api/admin/storefronts/CATHOLIC_CHRISTIAN/catalog-memberships',
        '/api/admin/storefronts/%63atholic-christian/catalog-memberships',
        '/api/v1/admin/storefronts/catholic-christian/catalog-memberships',
        '/api/admin/storefronts/catholic-christian/memberships',
        '/api/admin/storefronts/catholic-christian/catalog-membership',
        validPath + '/',
        validPath + '/extra/segment',
        '/api/admin/storefronts/catholic-christian/catalog-memberships%2Fextra',
        validPath + '?storefront=hebrew-jewish',
        validPath + '?',
        createPath('hebrew-jewish') + '?faith=jewish'
      ]) {
        const denied = await call(DB, path, {body: validBody});
        assertBoundedError(denied, 404);
      }

      const updateBase = createPath('catholic-christian') + '/';
      for (const identifier of [
        'short',
        'a'.repeat(81),
        'author%20membership',
        'author-member-0001%2Fextra',
        'author-member-0001%252Fextra',
        'author-member-0001%5Cextra',
        'author-member-0001%255Cextra',
        'author-member-%ZZ',
        'constructor',
        '__proto__',
        'toString'
      ]) {
        const denied = await call(DB, updateBase + identifier, {
          method: 'PUT',
          body: {
            request_id: 'author-request-route-denied-0001',
            expected_content_version: 1,
            expected_content_hash: 'a'.repeat(64),
            storefront_slug: 'denied-route',
            public_title: 'Denied route',
            public_description: '',
            taxonomy_label: null,
            offered_for_sale: false,
            locale: 'en',
            direction: 'ltr',
            media: validBody.media
          }
        });
        assertBoundedError(denied, 404);
      }

      for (const method of ['GET', 'PUT', 'PATCH', 'DELETE']) {
        const denied = await call(DB, validPath, {
          method,
          body: validBody,
          originHeader: method === 'GET' ? null : ADMIN_ORIGIN,
          contentType: method === 'GET' ? null : 'application/json'
        });
        assertBoundedError(denied, 404);
      }
      const postToUpdate = await call(DB, updateBase + 'author-member-0001', {body: validBody});
      assertBoundedError(postToUpdate, 404);
      assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
        memberships: 0,
        media: 0,
        commands: 0,
        events: 0
      });
    });

    await t.test('content type, size, shape, authority, and unknown fields fail before mutation', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const fixture = seedAuthorableArtwork(sqlite, 'body-boundary');
      const path = createPath('catholic-christian');
      const valid = createBody(fixture, 'body-boundary');
      const forbiddenFields = [
        ['storefront', 'hebrew-jewish'],
        ['storefront_key', 'HEBREW_JEWISH'],
        ['storefront_id', '00000000-0000-5100-8000-000000000002'],
        ['faith', 'jewish'],
        ['religion', 'jewish'],
        ['approval_ref', 'forbidden-approval'],
        ['publication_state', 'PUBLISHED'],
        ['content_hash', 'a'.repeat(64)],
        ['expected_content_version', 1],
        ['expected_content_hash', 'a'.repeat(64)],
        ['actor', OWNER_SUBJECT],
        ['actor_subject', OWNER_SUBJECT],
        ['price', 100],
        ['price_cents', 100],
        ['inventory', 2],
        ['inventory_count', 2],
        ['payment', 'paid'],
        ['payment_intent', 'pi_forbidden'],
        ['constructor', {storefront_key: 'HEBREW_JEWISH'}],
        ['prototype', {storefront_key: 'HEBREW_JEWISH'}],
        ['__proto__', {storefront_key: 'HEBREW_JEWISH'}]
      ];
      for (const [field, value] of forbiddenFields) {
        const candidate = Object.fromEntries([...Object.entries(valid), [field, value]]);
        const denied = await call(DB, path, {body: candidate});
        assertBoundedError(denied, 400);
      }

      for (const field of [
        'approval_ref',
        'content_hash',
        'actor',
        'storefront_key',
        'artwork_id',
        'price_cents',
        'inventory',
        'payment',
        'constructor',
        'prototype',
        '__proto__'
      ]) {
        const nested = Object.fromEntries([
          ...Object.entries(valid.media[0]),
          [field, field === '__proto__' ? {authority: true} : 'forbidden']
        ]);
        const denied = await call(DB, path, {
          body: {...valid, media: [nested, valid.media[1]]}
        });
        assertBoundedError(denied, 400);
      }

      for (const body of [
        null,
        [],
        'not an object',
        7,
        {...valid, media: null},
        {...valid, media: {}},
        {...valid, media: [null]},
        {...valid, media: [[]]}
      ]) {
        const denied = await call(DB, path, {body});
        assertBoundedError(denied, 400);
      }

      const invalidJson = await call(DB, path, {rawBody: '{', contentType: 'application/json'});
      assertBoundedError(invalidJson, 400);
      for (const contentType of [
        null,
        'text/plain',
        'application/jsonp',
        'application/json-seq',
        'application/problem+json',
        'application/json-malicious'
      ]) {
        const denied = await call(DB, path, {
          rawBody: JSON.stringify(valid),
          contentType
        });
        assertBoundedError(denied, 415);
      }
      const oversized = await call(DB, path, {
        body: {...valid, public_description: 'x'.repeat(33 * 1024)}
      });
      assertBoundedError(oversized, 413);

      const longUnknown = 'x'.repeat(1024);
      const boundedUnknown = await call(DB, path, {
        body: Object.fromEntries([...Object.entries(valid), [longUnknown, true]])
      });
      assertBoundedError(boundedUnknown, 400);
      assert.ok(JSON.stringify(boundedUnknown.body).length < 512);
      assert.equal(JSON.stringify(boundedUnknown.body).includes(longUnknown), false);

      const updateWithArtworkAuthority = await call(
        DB,
        updatePath('catholic-christian', 'author-member-body-boundary'),
        {
          method: 'PUT',
          body: {
            ...updateBody({
              content_version: 1,
              content_hash: 'a'.repeat(64)
            }, valid, 'body-boundary'),
            artwork_id: fixture.artwork
          }
        }
      );
      assertBoundedError(updateWithArtworkAuthority, 400);
      assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
        memberships: 0,
        media: 0,
        commands: 0,
        events: 0
      });
    });

    await t.test('existing verifier is the sole owner login and origin boundary', async () => {
      const {sqlite, DB} = harness();
      await initialize(DB);
      const fixture = seedAuthorableArtwork(sqlite, 'auth-boundary');
      const path = createPath('catholic-christian');
      const body = createBody(fixture, 'auth-boundary');

      const anonymous = await call(DB, path, {body, token: null});
      assertBoundedError(anonymous, 401);

      const reviewerSubject = 'other-reviewer-subject-0001';
      sqlite.prepare(
        'INSERT INTO commerce_storefront_grants(id,account_subject,storefront_id,permission) ' +
        "VALUES('author-route-reviewer-grant-0001',?,?,'catalog_editor')"
      ).run(reviewerSubject, CATHOLIC_STOREFRONT_ID);
      const grantAlone = await call(DB, path, {
        body,
        token: tokenFor(reviewerSubject)
      });
      assertBoundedError(grantAlone, 401);

      const missingOrigin = await call(DB, path, {body, originHeader: null});
      assertBoundedError(missingOrigin, 403);
      const foreignOrigin = await call(DB, path, {body, originHeader: STORE_ORIGIN});
      assertBoundedError(foreignOrigin, 403);
      const wrongHost = await call(DB, path, {
        body,
        origin: STORE_ORIGIN,
        originHeader: STORE_ORIGIN
      });
      assertBoundedError(wrongHost, 404);
      const lookalikeHost = await call(DB, path, {
        body,
        origin: 'https://thearkadmin.nyahsark.com.evil.example',
        originHeader: 'https://thearkadmin.nyahsark.com.evil.example'
      });
      assertBoundedError(lookalikeHost, 404);
      assert.deepEqual(authoringCounts(sqlite, fixture.artwork), {
        memberships: 0,
        media: 0,
        commands: 0,
        events: 0
      });

      const currentAuth = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
      assert.equal(currentAuth, AUTH_SOURCE);
      assert.match(currentAuth, /adminSubjects\(env\)/);
      assert.doesNotMatch(currentAuth, /commerce_storefront_grants|catalog-memberships|reviewer|permission/);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
