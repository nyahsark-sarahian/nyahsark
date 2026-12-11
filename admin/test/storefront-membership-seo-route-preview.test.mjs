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

const ADMIN_ORIGIN = 'https://thearkadmin.nyahsark.com';
const STORE_ORIGIN = 'https://nyahsark.com';
const SUPABASE_URL = 'https://nyahsark-seo-route-preview.supabase.co';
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

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: STORE_ORIGIN,
    ADMIN_ORIGIN,
    SUPABASE_URL: `${SUPABASE_URL}/`,
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_seo_route_preview_test',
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
  method = 'GET',
  token = tokenFor(OWNER_SUBJECT),
  body,
  rawBody,
  contentType = 'application/json',
  originHeader = ADMIN_ORIGIN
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
  const result = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {
    originHeader: null,
    contentType: null
  });
  assert.equal(result.response.status, 200);
}

function seedDraft(sqlite, suffix, storefrontId) {
  const artworkId = `seo-route-artwork-${suffix}`;
  const revisionId = `seo-route-revision-${suffix}`;
  const mediaId = `seo-route-media-${suffix}`;
  const membershipId = `seo-route-member-${suffix}`;
  const storefrontSlug = `seo-route-${suffix}`;
  const revisionHash = createHash('sha256').update(`revision:${suffix}`).digest('hex');
  const contentHash = createHash('sha256').update(`membership:${suffix}`).digest('hex');
  const locale = storefrontId === HEBREW_STOREFRONT_ID ? 'he' : 'en';
  const direction = storefrontId === HEBREW_STOREFRONT_ID ? 'rtl' : 'ltr';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)')
    .run(artworkId, `seo-route-stable-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,title,offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,1,?,0,?,?,'seo-route-preview-test')`).run(
    revisionId,
    artworkId,
    `SEO route ${suffix}`,
    JSON.stringify({offered_for_sale: false}),
    revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,mime_type,state)
    VALUES(?,?,'managed','image/webp','ready')`).run(mediaId, artworkId);
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,?)`).run(revisionId, mediaId, `SEO route ${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES(?,?,?,?,1)`).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare(`INSERT INTO catalog_memberships(
      id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
      publication_state,offered_for_sale,locale,direction,content_version,content_hash
    ) VALUES(?,?,?,?,?,?,'Devotional art','DRAFT',0,?,?,1,?)`).run(
    membershipId,
    artworkId,
    storefrontId,
    storefrontSlug,
    `SEO route ${suffix}`,
    `Description ${suffix}`,
    locale,
    direction,
    contentHash
  );
  sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,content_version
    ) VALUES(?,?,?,?,?,?,0,1,1)`).run(
    `seo-route-member-media-${suffix}`,
    membershipId,
    mediaId,
    `SEO route ${suffix}`,
    locale,
    direction
  );
  return {membershipId, storefrontSlug, contentHash};
}

function route(storefront, membershipId) {
  return `/api/admin/storefronts/${storefront}/catalog-memberships/${membershipId}/seo`;
}

function seoBody(fixture, requestId, extra = {}) {
  return {
    request_id: requestId,
    expected_membership_content_version: 1,
    expected_membership_content_hash: fixture.contentHash,
    expected_seo_version: null,
    expected_seo_hash: null,
    seo_title: `SEO title ${requestId}`,
    meta_description: `SEO description ${requestId}`,
    note: 'Synthetic SEO route contract test.',
    ...extra
  };
}

function itemFor(preview, membershipId) {
  const item = preview.body.items.find((candidate) => candidate.seo_context?.membership_id === membershipId);
  assert.ok(item, `preview item ${membershipId}`);
  return item;
}

function assertNoPrivateAuthority(value) {
  const forbidden = new Set([
    'approval_ref', 'actor', 'actor_subject', 'owner_subject', 'request_hash',
    'grant', 'grants', 'permission', 'permissions'
  ]);
  const visit = (current) => {
    if (!current || typeof current !== 'object') return;
    for (const [key, nested] of Object.entries(current)) {
      assert.equal(forbidden.has(key), false, `private authority key ${key}`);
      visit(nested);
    }
  };
  visit(value);
}

function baselineBoundContext(sqlite) {
  return sqlite.prepare(`SELECT m.id,m.content_version,m.content_hash,h.seo_version,h.seo_hash
    FROM catalog_memberships m
    JOIN catalog_artworks a ON a.id=m.artwork_id
    JOIN catalog_membership_seo_heads h ON h.membership_id=m.id
    WHERE a.stable_id='art-001' AND m.storefront_id=?`).get(CATHOLIC_STOREFRONT_ID);
}

test('storefront SEO route and preview enforce exact owner, store, version, and safe-output contracts', async () => {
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
    const {sqlite, DB} = harness();
    await initialize(DB);
    const catholic = seedDraft(sqlite, 'catholic-0001', CATHOLIC_STOREFRONT_ID);
    const hebrew = seedDraft(sqlite, 'hebrew-0001', HEBREW_STOREFRONT_ID);

    const catholicBefore = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview');
    assert.equal(catholicBefore.response.status, 200);
    const firstSave = itemFor(catholicBefore, catholic.membershipId);
    assert.deepEqual(Object.keys(firstSave.seo_context).sort(), [
      'expected_membership_content_hash', 'expected_membership_content_version',
      'expected_seo_hash', 'expected_seo_version', 'membership_id'
    ]);
    assert.equal(firstSave.seo_context.expected_seo_version, null);
    assert.equal(firstSave.seo_context.expected_seo_hash, null);
    assert.equal(firstSave.seo_snapshot, null);
    assert.equal(firstSave.seo_binding, null);
    assert.deepEqual(firstSave.seo_readiness, {
      editable: true,
      ready: false,
      ready_for_review: false,
      bound: false,
      matches_membership_content: false
    });
    assert.equal(firstSave.canonical_url, `${STORE_ORIGIN}/catholic/artwork.html?id=${catholic.storefrontSlug}`);
    assert.equal(firstSave.social_preview, null);
    assert.equal(firstSave.command_context.expected_seo_version, null);
    assert.equal(firstSave.command_context.expected_seo_hash, null);
    assertNoPrivateAuthority(firstSave);

    const hebrewBefore = await call(DB, '/api/admin/storefronts/hebrew-jewish/catalog-preview');
    assert.equal(hebrewBefore.response.status, 200);
    const hebrewItem = itemFor(hebrewBefore, hebrew.membershipId);
    assert.equal(hebrewItem.canonical_url, `${STORE_ORIGIN}/jewish/artwork.html?id=${hebrew.storefrontSlug}`);
    assert.equal(hebrewItem.direction, 'rtl');
    assert.equal(hebrewItem.locale, 'he');
    assertNoPrivateAuthority(hebrewItem);

    const create = seoBody(catholic, 'seo-route-create-0001');
    const created = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: create
    });
    assert.equal(created.response.status, 201);
    assert.deepEqual(Object.keys(created.body).sort(), [
      'created_at', 'idempotent', 'membership_content_hash', 'membership_content_version',
      'membership_id', 'seo_hash', 'seo_version', 'storefront_key'
    ]);
    assert.equal(created.body.membership_id, catholic.membershipId);
    assert.equal(created.body.storefront_key, 'CATHOLIC_CHRISTIAN');
    assert.equal(created.body.seo_version, 1);
    assert.equal(created.body.idempotent, false);

    const afterCreate = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview');
    const ready = itemFor(afterCreate, catholic.membershipId);
    assert.deepEqual(Object.keys(ready.seo_snapshot).sort(), [
      'membership_content_hash', 'membership_content_version', 'meta_description',
      'seo_hash', 'seo_title', 'seo_version'
    ]);
    assert.equal(ready.seo_snapshot.seo_version, created.body.seo_version);
    assert.equal(ready.seo_snapshot.seo_hash, created.body.seo_hash);
    assert.equal(ready.seo_context.expected_seo_version, created.body.seo_version);
    assert.equal(ready.seo_context.expected_seo_hash, created.body.seo_hash);
    assert.equal(ready.command_context.expected_seo_version, created.body.seo_version);
    assert.equal(ready.command_context.expected_seo_hash, created.body.seo_hash);
    assert.equal(ready.seo_binding, null);
    assert.deepEqual(ready.seo_readiness, {
      editable: true,
      ready: true,
      ready_for_review: true,
      bound: false,
      matches_membership_content: true
    });
    assert.deepEqual(ready.social_preview, {
      title: create.seo_title,
      description: create.meta_description,
      image_url: `/api/admin/media/seo-route-media-catholic-0001/display`
    });
    assertNoPrivateAuthority(ready);

    const update = seoBody(catholic, 'seo-route-update-0001', {
      expected_seo_version: created.body.seo_version,
      expected_seo_hash: created.body.seo_hash,
      seo_title: 'Second SEO title',
      meta_description: 'Second SEO description'
    });
    const updated = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: update
    });
    assert.equal(updated.response.status, 201);
    assert.equal(updated.body.seo_version, 2);
    assert.notEqual(updated.body.seo_hash, created.body.seo_hash);

    const replay = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: structuredClone(update)
    });
    assert.equal(replay.response.status, 200);
    assert.equal(replay.body.idempotent, true);
    assert.equal(replay.body.seo_version, updated.body.seo_version);
    assert.equal(replay.body.seo_hash, updated.body.seo_hash);

    const collision = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: {...update, seo_title: 'Changed request reuse'}
    });
    assert.equal(collision.response.status, 409);

    const stale = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: seoBody(catholic, 'seo-route-stale-0001', {
        expected_seo_version: created.body.seo_version,
        expected_seo_hash: created.body.seo_hash
      })
    });
    assert.equal(stale.response.status, 409);

    const wrongStore = await call(DB, route('hebrew-jewish', catholic.membershipId), {
      method: 'PUT',
      body: seoBody(catholic, 'seo-route-wrong-store-0001', {
        expected_seo_version: updated.body.seo_version,
        expected_seo_hash: updated.body.seo_hash
      })
    });
    assert.equal(wrongStore.response.status, 404);

    const unauthorized = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      token: tokenFor('ungranted-editor-subject'),
      body: seoBody(catholic, 'seo-route-forbidden-0001', {
        expected_seo_version: updated.body.seo_version,
        expected_seo_hash: updated.body.seo_hash
      })
    });
    assert.equal(unauthorized.response.status, 401);

    const invalidTitle = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: seoBody(catholic, 'seo-route-invalid-title-0001', {
        expected_seo_version: updated.body.seo_version,
        expected_seo_hash: updated.body.seo_hash,
        seo_title: 'unsafe\u200btitle'
      })
    });
    assert.equal(invalidTitle.response.status, 400);
    assert.deepEqual(Object.keys(invalidTitle.body.field_errors), ['seo_title']);
    assert.equal(typeof invalidTitle.body.field_errors.seo_title, 'string');
    assert.ok(invalidTitle.body.field_errors.seo_title.length > 0);
    assert.ok(invalidTitle.body.field_errors.seo_title.length <= 160);
    assert.equal(JSON.stringify(invalidTitle.body).includes('unsafe\u200btitle'), false);

    const queryRejected = await call(DB, `${route('catholic-christian', catholic.membershipId)}?storefront=catholic-christian`, {
      method: 'PUT',
      body: update
    });
    assert.equal(queryRejected.response.status, 404);
    const methodRejected = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'POST',
      body: update
    });
    assert.equal(methodRejected.response.status, 404);
    const bodyStoreRejected = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: {...update, storefront_key: 'HEBREW_JEWISH'}
    });
    assert.equal(bodyStoreRejected.response.status, 400);
    const mediaTypeRejected = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      rawBody: JSON.stringify(update),
      contentType: 'text/plain'
    });
    assert.equal(mediaTypeRejected.response.status, 415);
    const oversized = await call(DB, route('catholic-christian', catholic.membershipId), {
      method: 'PUT',
      body: {...update, request_id: 'seo-route-oversized-0001', note: 'n'.repeat(9000)}
    });
    assert.equal(oversized.response.status, 413);

    const bound = baselineBoundContext(sqlite);
    const boundEdit = await call(DB, route('catholic-christian', bound.id), {
      method: 'PUT',
      body: {
        request_id: 'seo-route-bound-0001',
        expected_membership_content_version: Number(bound.content_version),
        expected_membership_content_hash: bound.content_hash,
        expected_seo_version: Number(bound.seo_version),
        expected_seo_hash: bound.seo_hash,
        seo_title: 'Bound metadata cannot be edited',
        meta_description: 'A successor workflow is required.',
        note: 'Synthetic bound-state rejection test.'
      }
    });
    assert.equal(boundEdit.response.status, 422);

    const boundPreview = await call(DB, '/api/admin/storefronts/catholic-christian/catalog-preview');
    const baseline = boundPreview.body.items.find((item) => item.stable_id === 'art-001');
    assert.ok(baseline);
    assert.equal(baseline.seo_context, null);
    assert.deepEqual(Object.keys(baseline.seo_binding).sort(), ['kind', 'seo_version']);
    assert.equal(Object.hasOwn(baseline.seo_binding, 'seo_hash'), false);
    assert.equal(baseline.seo_readiness.editable, false);
    assert.equal(baseline.seo_readiness.ready, true);
    assert.equal(baseline.seo_readiness.bound, true);
    assert.equal(baseline.command_context.expected_seo_version, null);
    assert.equal(baseline.command_context.expected_seo_hash, null);
    assert.equal(baseline.canonical_url, `${STORE_ORIGIN}/catholic/artwork.html?id=art-001`);
    assertNoPrivateAuthority(baseline);

    const counts = sqlite.prepare(`SELECT
        (SELECT count(*) FROM catalog_membership_seo_commands WHERE membership_id=?) AS commands,
        (SELECT count(*) FROM catalog_membership_seo_events WHERE membership_id=?) AS events,
        (SELECT count(*) FROM catalog_membership_seo_versions WHERE membership_id=?) AS versions
      `).get(catholic.membershipId, catholic.membershipId, catholic.membershipId);
    assert.deepEqual({...counts}, {commands: 2, events: 2, versions: 2});
  } finally {
    globalThis.fetch = originalFetch;
  }
});
