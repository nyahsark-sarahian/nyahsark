import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');

const ADMIN_ORIGIN = 'https://thearkadmin.nyahsark.com';
const STORE_ORIGIN = 'https://nyahsark.com';
const SUPABASE_URL = 'https://nyahsark-lifecycle-route.supabase.co';
const OWNER_SUBJECT = '11111111-2222-4333-8444-555555555555';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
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
    sqlite,
    DB: {
      prepare(sql) { return statement(sql); },
      async batch(statements) {
        sqlite.exec('BEGIN IMMEDIATE');
        try {
          const output = [];
          for (const item of statements) output.push(await item.run());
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

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: STORE_ORIGIN,
    ADMIN_ORIGIN,
    SUPABASE_URL: `${SUPABASE_URL}/`,
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_lifecycle_route_test',
    SARAH_AUTH_SUB: OWNER_SUBJECT,
    DB
  };
}

function harness() {
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
  return database();
}

async function call(DB, path, {
  method = 'POST',
  token = tokenFor(OWNER_SUBJECT),
  originHeader = ADMIN_ORIGIN,
  body,
  rawBody,
  contentType = 'application/json'
} = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (originHeader != null) headers.Origin = originHeader;
  if (contentType != null) headers['Content-Type'] = contentType;
  const payload = rawBody !== undefined ? rawBody : body === undefined ? undefined : JSON.stringify(body);
  const response = await entrypoint.default.fetch(new Request(ADMIN_ORIGIN + path, {
    method,
    headers,
    body: method === 'GET' || method === 'HEAD' ? undefined : payload
  }), environment(DB));
  let responseBody;
  try { responseBody = await response.json(); } catch { responseBody = null; }
  return {response, body: responseBody};
}

async function initialize(DB) {
  const response = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {
    method: 'GET', originHeader: null, contentType: null
  });
  assert.equal(response.response.status, 200);
}

function seedMembership(sqlite, suffix, storefrontId) {
  const artwork = `lifecycle-route-artwork-${suffix}`;
  const revision = `lifecycle-route-revision-${suffix}`;
  const membership = `lifecycle-route-member-${suffix}`;
  const revisionHash = `${suffix}r`.padEnd(64, 'r').slice(0, 64);
  const contentHash = `${suffix}m`.padEnd(64, 'm').slice(0, 64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `lifecycle-route-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,'{}',?,'lifecycle-route-test')`).run(revision, artwork, `Lifecycle ${suffix}`, revisionHash);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artwork, revision, revision, revision);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,'','DRAFT',0,'en','ltr',1,?)`).run(
    membership,
    artwork,
    storefrontId,
    `lifecycle-route-${suffix}`,
    `Lifecycle ${suffix}`,
    contentHash
  );
  return {membership, contentHash};
}

function path(storefront, membership) {
  return `/api/admin/storefronts/${storefront}/memberships/${membership}/lifecycle-commands`;
}

function body(fixture, action, expectedState, requestId, extra = {}) {
  return {
    request_id: requestId,
    action,
    expected_state: expectedState,
    expected_content_version: 1,
    expected_content_hash: fixture.contentHash,
    note: action === 'ARCHIVE' ? 'Owner requested archival.' : 'Owner requested private restoration.',
    ...extra
  };
}

function installAuthStub() {
  const original = globalThis.fetch;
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
  return () => { globalThis.fetch = original; };
}

test('fixed lifecycle routes support both stores, exact replay, owner-only authority, and private headers', async () => {
  const restoreFetch = installAuthStub();
  try {
    const {sqlite, DB} = harness();
    await initialize(DB);
    const catholic = seedMembership(sqlite, 'catholic', CATHOLIC_STOREFRONT_ID);
    const hebrew = seedMembership(sqlite, 'hebrew', HEBREW_STOREFRONT_ID);
    for (const [slug, fixture] of [['catholic-christian', catholic], ['hebrew-jewish', hebrew]]) {
      const route = path(slug, fixture.membership);
      const requestBody = body(fixture, 'ARCHIVE', 'DRAFT', `lifecycle-route-archive-${slug}`);
      const first = await call(DB, route, {body: requestBody});
      assert.equal(first.response.status, 201);
      assert.equal(first.body.storefront_key, slug === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH');
      assert.equal(first.body.to_state, 'ARCHIVED');
      assert.equal(first.response.headers.get('cache-control'), 'private, no-store, no-transform');
      const replay = await call(DB, route, {body: requestBody});
      assert.equal(replay.response.status, 200);
      assert.equal(replay.body.idempotent, true);
    }

    const nonOwner = seedMembership(sqlite, 'nonowner', CATHOLIC_STOREFRONT_ID);
    const denied = await call(DB, path('catholic-christian', nonOwner.membership), {
      token: tokenFor('authenticated-nonowner-1'),
      body: body(nonOwner, 'ARCHIVE', 'DRAFT', 'lifecycle-route-nonowner')
    });
    // The existing owner-only verifier rejects any other subject before the
    // lifecycle service's own bounded 403 check can run.
    assert.equal(denied.response.status, 401);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(nonOwner.membership).n, 0);

    const wrongStore = await call(DB, path('hebrew-jewish', nonOwner.membership), {
      body: body(nonOwner, 'ARCHIVE', 'DRAFT', 'lifecycle-route-wrong-store')
    });
    const unknown = await call(DB, path('hebrew-jewish', 'lifecycle-route-member-unknown'), {
      body: body(nonOwner, 'ARCHIVE', 'DRAFT', 'lifecycle-route-unknown')
    });
    assert.equal(wrongStore.response.status, 404);
    assert.equal(unknown.response.status, 404);
    assert.equal(wrongStore.body.error, unknown.body.error);
  } finally {
    restoreFetch();
  }
});

test('lifecycle route rejects alternate authority, malformed paths, methods, media types, bodies, and stale CAS', async () => {
  const restoreFetch = installAuthStub();
  try {
    const {sqlite, DB} = harness();
    await initialize(DB);
    const fixture = seedMembership(sqlite, 'negative', CATHOLIC_STOREFRONT_ID);
    const route = path('catholic-christian', fixture.membership);
    const valid = body(fixture, 'ARCHIVE', 'DRAFT', 'lifecycle-route-negative');
    for (const request of [
      {label: 'query authority', route: `${route}?storefront=hebrew-jewish`, options: {body: valid}},
      {label: 'extra segment', route: `${route}/extra`, options: {body: valid}},
      {label: 'double encoding', route: path('catholic-christian', 'lifecycle%252Fmember'), options: {body: valid}},
      {label: 'wrong method', route, options: {method: 'PUT', body: valid}}
    ]) {
      const result = await call(DB, request.route, request.options);
      assert.equal(result.response.status, 404, request.label);
    }
    assert.equal((await call(DB, route, {body: valid, contentType: 'text/plain'})).response.status, 415);
    assert.equal((await call(DB, route, {rawBody: '{', contentType: 'application/json'})).response.status, 400);
    assert.equal((await call(DB, route, {
      body: {...valid, target_state: 'ARCHIVED'}
    })).response.status, 400);
    assert.equal((await call(DB, route, {
      body: {...valid, expected_content_hash: 'z'.repeat(64)}
    })).response.status, 409);
    assert.equal((await call(DB, route, {
      rawBody: JSON.stringify({...valid, note: 'x'.repeat(17 * 1024)})
    })).response.status, 413);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(fixture.membership).n, 0);
  } finally {
    restoreFetch();
  }
});

test('lifecycle HTTP note bounds use normalized Unicode code points without partial mutation', async () => {
  const restoreFetch = installAuthStub();
  try {
    const {sqlite, DB} = harness();
    await initialize(DB);
    const cases = [
      {suffix: 'unicode-short', count: 4, status: 400, writes: 0},
      {suffix: 'unicode-minimum', count: 8, status: 201, writes: 1},
      {suffix: 'unicode-maximum', count: 2000, status: 201, writes: 1},
      {suffix: 'unicode-over', count: 2001, status: 400, writes: 0}
    ];
    for (const item of cases) {
      const fixture = seedMembership(sqlite, item.suffix, CATHOLIC_STOREFRONT_ID);
      const result = await call(DB, path('catholic-christian', fixture.membership), {
        body: body(fixture, 'ARCHIVE', 'DRAFT', `lifecycle-route-${item.suffix}`, {
          note: '😀'.repeat(item.count)
        })
      });
      assert.equal(result.response.status, item.status, item.suffix);
      assert.equal(
        sqlite.prepare('SELECT count(*) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(fixture.membership).n,
        item.writes,
        item.suffix
      );
      assert.equal(
        sqlite.prepare('SELECT publication_state FROM catalog_memberships WHERE id=?').get(fixture.membership).publication_state,
        item.writes ? 'ARCHIVED' : 'DRAFT',
        item.suffix
      );
      if (item.writes) {
        assert.equal(
          sqlite.prepare('SELECT length(note) AS n FROM catalog_membership_lifecycle_commands WHERE membership_id=?').get(fixture.membership).n,
          item.count,
          item.suffix
        );
      }
    }
  } finally {
    restoreFetch();
  }
});
