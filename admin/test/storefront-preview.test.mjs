import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {getStorefrontCatalogPreview, previewCommandContext} = await import('../src/storefront-catalog-preview.js');

const adminOrigin = 'https://thearkadmin.nyahsark.com';
const storeOrigin = 'https://nyahsark.com';
const supabaseUrl = 'https://nyahsark-preview.supabase.co';
const ownerSubject = '11111111-2222-4333-8444-555555555555';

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
          const out = [];
          for (const statement of statements) out.push(await statement.run());
          sqlite.exec('COMMIT');
          return out;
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
    iss: `${supabaseUrl}/auth/v1`,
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
    STOREFRONT_ORIGIN: storeOrigin,
    ADMIN_ORIGIN: adminOrigin,
    SUPABASE_URL: `${supabaseUrl}/`,
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_preview_test',
    SARAH_AUTH_SUB: ownerSubject,
    DB
  };
}

async function request(DB, path, {origin = adminOrigin, token = tokenFor(ownerSubject), method = 'GET', originHeader = ''} = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (originHeader) headers.Origin = originHeader;
  const response = await entrypoint.default.fetch(new Request(origin + path, {method, headers}), environment(DB));
  const body = await response.json();
  return {response, body};
}

function adminAssets() {
  const root = fileURLToPath(new URL('../ui/', import.meta.url));
  const calls = [];
  return {
    calls,
    async fetch(assetRequest) {
      const pathname = new URL(assetRequest.url).pathname;
      calls.push(pathname);
      const file = resolve(root, pathname.replace(/^\/+/, ''));
      if (file !== root && !file.startsWith(root.endsWith(sep) ? root : root + sep)) return new Response('Not found', {status: 404});
      try {
        return new Response(readFileSync(file));
      } catch {
        return new Response('Not found', {status: 404});
      }
    }
  };
}

function moduleSpecifiers(source) {
  return [
    ...source.matchAll(/\bfrom\s*['"](\.[^'"]+)['"]/g),
    ...source.matchAll(/\bimport\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g)
  ].map((match) => match[1]);
}

async function authenticatedModuleGraph(DB, token) {
  const assets = adminAssets();
  const env = {...environment(DB), ASSETS: assets};
  const bodies = new Map();
  const queue = ['/admin.html'];
  while (queue.length) {
    const path = queue.shift();
    if (bodies.has(path)) continue;
    const response = await entrypoint.default.fetch(new Request(adminOrigin + path, {
      headers: {Authorization: `Bearer ${token}`}
    }), env);
    const text = await response.text();
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('cache-control'), 'private, no-store, no-transform', path);
    const disk = readFileSync(resolve(fileURLToPath(new URL('../ui/', import.meta.url)), path.slice(1)), 'utf8');
    assert.equal(text, disk, path);
    bodies.set(path, text);
    for (const src of text.matchAll(/<script\s+type="module"\s+src="([^"]+)"/g)) queue.push(src[1]);
    for (const spec of moduleSpecifiers(text)) queue.push(new URL(spec, adminOrigin + path).pathname);
  }
  assert.equal(bodies.has('/auth/password-signin.js'), true);
  assert.equal(bodies.has('/admin.js'), true);
  assert.equal(bodies.has('/storefront-preview.js'), true);
  assert.equal(assets.calls.includes('/storefront-preview.js'), true);
  const preview = bodies.get('/storefront-preview.js');
  const admin = bodies.get('/admin.js');
  const previewCalls = admin.slice(admin.indexOf('async function loadStorefrontPreview'), admin.indexOf('async function switchView'));
  assert.ok(previewCalls.includes('async function loadStorefrontPreview'));
  assert.match(previewCalls, /\/api\/admin\/storefronts\/catholic-christian\/catalog-preview/);
  assert.match(previewCalls, /\/api\/admin\/storefronts\/hebrew-jewish\/catalog-preview/);
  assert.match(previewCalls, /\bapi\(/);
  assert.doesNotMatch(previewCalls, /sendJSON|\bPOST\b|\bPUT\b|\bPATCH\b|\bDELETE\b|\/publish|\/archive|\/restore|artwork-drafts|store-order/);
  assert.doesNotMatch(preview, /innerHTML|insertAdjacentHTML|\/catalog-media/);
  assert.match(preview, /\/api\/admin\/storefronts\/catholic-christian\/memberships\//);
  assert.match(preview, /\/api\/admin\/storefronts\/hebrew-jewish\/memberships\//);
  assert.match(preview, /privateImage/);
  assert.match(preview, /el\(/);
  const missing = await entrypoint.default.fetch(new Request(adminOrigin + '/storefront-preview.js'), {...environment(DB), ASSETS: {async fetch() { return new Response('hidden', {status: 200}); }}});
  assert.equal(missing.status, 200);
  const blocked = await entrypoint.default.fetch(new Request(adminOrigin + '/not-on-the-admin-allowlist.js', {
    headers: {Authorization: `Bearer ${token}`}
  }), env);
  assert.equal(blocked.status, 404);
  const publicHost = await entrypoint.default.fetch(new Request(storeOrigin + '/storefront-preview.js', {
    headers: {Authorization: `Bearer ${token}`}
  }), env);
  assert.equal(publicHost.status, 404);
}

function membership(sqlite, {id, artwork, stable, storefront, slug, title, state, approval, description, taxonomy}) {
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, stable);
  sqlite.prepare(`INSERT INTO catalog_memberships(id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash)
    VALUES(?,?,?,?,?,?,?,?,0,'en','ltr',?,3,?)`).run(
    id, artwork, storefront, slug, title, description, taxonomy, state, approval, 'c'.repeat(64)
  );
}

test('preview command context is exact and fails closed for missing or malformed database values', () => {
  const valid = {
    id: 'membership-valid-0001',
    publication_state: 'CONTENT_REVIEW',
    content_version: 7,
    content_hash: 'a'.repeat(64),
    published_revision_id: 'revision-valid-0001',
    artwork_revision_hash: 'b'.repeat(64)
  };
  const context = previewCommandContext(valid);
  assert.deepEqual(context, {
    membership_id: valid.id,
    expected_state: valid.publication_state,
    expected_content_version: valid.content_version,
    expected_content_hash: valid.content_hash,
    artwork_revision_id: valid.published_revision_id,
    artwork_revision_hash: valid.artwork_revision_hash
  });
  assert.deepEqual(Object.keys(context), [
    'membership_id',
    'expected_state',
    'expected_content_version',
    'expected_content_hash',
    'artwork_revision_id',
    'artwork_revision_hash'
  ]);
  assert.equal('action' in context, false);
  assert.equal('target' in context, false);

  const unpublished = {
    ...valid,
    publication_state: 'UNPUBLISHED',
    seo_membership_content_version: valid.content_version,
    seo_membership_content_hash: valid.content_hash,
    seo_version: 4,
    seo_hash: 'e'.repeat(64),
    seo_title: 'Exact reviewed SEO title',
    meta_description: 'Exact reviewed SEO description.',
    seo_source_kind: 'OWNER_AUTHORED',
    bound_seo_version: 4,
    bound_seo_hash: 'e'.repeat(64),
    binding_kind: 'REVIEWED',
    binding_provenance: null
  };
  assert.deepEqual(previewCommandContext(unpublished, {seoSchema: true}), {
    ...context,
    expected_state: 'UNPUBLISHED',
    expected_seo_version: 4,
    expected_seo_hash: 'e'.repeat(64)
  });
  assert.deepEqual(previewCommandContext({...unpublished, bound_seo_hash: 'f'.repeat(64)}, {seoSchema: true}), {
    ...context,
    expected_state: 'UNPUBLISHED',
    expected_seo_version: null,
    expected_seo_hash: null
  });

  for (const [reason, invalid] of [
    ['missing head', {...valid, published_revision_id: null, artwork_revision_hash: null}],
    ['archived head', {...valid, archived_at: 1}],
    ['missing or wrong-artwork revision', {...valid, artwork_revision_hash: null}],
    ['malformed membership id', {...valid, id: 'bad id!!!'}],
    ['malformed revision id', {...valid, published_revision_id: 'bad revision id'}],
    ['malformed state', {...valid, publication_state: 'READY_TO_PUBLISH'}],
    ['string version', {...valid, content_version: '7'}],
    ['fractional version', {...valid, content_version: 1.5}],
    ['short membership hash', {...valid, content_hash: 'a'.repeat(63)}],
    ['malformed membership hash', {...valid, content_hash: `${'a'.repeat(63)}!`}],
    ['short revision hash', {...valid, artwork_revision_hash: 'b'.repeat(15)}],
    ['malformed revision hash', {...valid, artwork_revision_hash: `${'b'.repeat(63)}!`}]
  ]) assert.equal(previewCommandContext(invalid), null, reason);
});

test('owner catalog preview exposes owner workflow context, is storefront-fixed, and does not require a grant', async () => {
  const auth = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
  const previewSource = readFileSync(new URL('../src/storefront-catalog-preview.js', import.meta.url), 'utf8');
  const entrySource = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');
  assert.match(auth, /adminSubjects\(env\)/);
  assert.doesNotMatch(previewSource, /assertStorefrontGrant/);
  assert.doesNotMatch(entrySource, /assertStorefrontGrant/);
  assert.match(previewSource, /a\.artwork_id=m\.artwork_id/);
  assert.match(previewSource, /LEFT JOIN catalog_artwork_heads h ON h\.artwork_id=m\.artwork_id[\s\S]*h\.archived_at IS NULL[\s\S]*h\.published_revision_id IS NOT NULL/);
  assert.match(previewSource, /LEFT JOIN catalog_artwork_revisions r ON r\.id=h\.published_revision_id[\s\S]*r\.artwork_id=m\.artwork_id/);
  assert.match(previewSource, /JOIN catalog_storefront_membership_order ordering[\s\S]*ordering\.membership_id=m\.id[\s\S]*ordering\.storefront_id=m\.storefront_id/);
  assert.match(previewSource, /ORDER BY ordering\.position,m\.id/);
  assert.match(previewSource, /Storefront membership order is unavailable/);
  assert.match(previewSource, /const hydratedOrdering = await storefrontOrder\(database, storefront\.id\)/);
  assert.match(previewSource, /hydratedOrdering\.version !== ordering\.version/);
  assert.doesNotMatch(previewSource, /\/catalog-media/);
  assert.match(entrySource, /\/api\/admin\/storefronts\/catholic-christian\/catalog-preview/);
  assert.match(entrySource, /\/api\/admin\/storefronts\/hebrew-jewish\/catalog-preview/);
  assert.doesNotMatch(entrySource, /\/api\/v1\/admin/);

  resetSchemaReadinessForTest();
  const {sqlite, DB} = database();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input?.url || input);
    if (!url.startsWith(`${supabaseUrl}/auth/v1/user`)) throw new Error(`Unexpected auth request ${url}`);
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
    const anonymous = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {token: null});
    assert.equal(anonymous.response.status, 401);
    assert.equal(JSON.stringify(anonymous.body).includes('Praying figure'), false);

    const other = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {token: tokenFor('other-subject-0001')});
    assert.equal(other.response.status, 401);
    assert.equal(JSON.stringify(other.body).includes('Praying figure'), false);

    const catholic = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview?faith=jewish&religion=jewish&page_size=500');
    assert.equal(catholic.response.status, 200);
    assert.equal(catholic.response.headers.get('cache-control'), 'private, no-store, no-transform');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_storefront_grants').get().n, 0);
    assert.equal(catholic.body.storefront_slug, 'catholic-christian');
    assert.equal(catholic.body.storefront_key, 'CATHOLIC_CHRISTIAN');
    assert.equal(catholic.body.owner_workflow_controls, true);
    assert.equal(Number.isSafeInteger(catholic.body.order_version), true);
    assert.equal(catholic.body.order_version >= 9, true);
    let orderVersionReads = 0;
    const racingDB = {
      prepare(sql) {
        const statement = DB.prepare(sql);
        if (!/^SELECT version\s+FROM catalog_storefront_membership_order_state\s+WHERE storefront_id=\?/m.test(sql.trim())) return statement;
        return {
          bind(...values) {
            const bound = statement.bind(...values);
            return {
              first() {
                const row = bound.first();
                orderVersionReads += 1;
                return orderVersionReads === 2 ? {...row, version: Number(row.version) + 1} : row;
              }
            };
          }
        };
      }
    };
    await assert.rejects(
      () => getStorefrontCatalogPreview(racingDB, 'CATHOLIC_CHRISTIAN'),
      (error) => error?.status === 503 && /changed during preview/.test(error.message)
    );
    assert.equal(orderVersionReads, 2);
    assert.equal(Object.hasOwn(catholic.body, 'read_only'), false);
    assert.equal(catholic.body.page_size, 10);
    assert.equal(catholic.body.total, 9);
    assert.equal(catholic.body.counts.PUBLISHED, 9);
    assert.equal(catholic.body.counts.DRAFT, 0);
    const art = catholic.body.items.find((item) => item.stable_id === 'art-001');
    assert.equal(art.public_title, 'Praying figure with golden rays');
    assert.equal(art.storefront_slug, 'art-001');
    assert.equal(art.publication_state, 'PUBLISHED');
    assert.equal(art.offered_for_sale, false);
    assert.equal(art.approval_present, true);
    assert.equal(Object.hasOwn(art, 'approval_ref'), false);
    assert.equal(art.locale, 'en');
    assert.equal(art.direction, 'ltr');
    assert.equal(art.content_version, 1);
    assert.equal(Number.isSafeInteger(art.store_position), true);
    assert.equal(art.store_position >= 1, true);
    assert.equal(art.media[0].display_url.startsWith('/api/admin/media/'), true);
    assert.equal(art.media[0].display_url.includes('/catalog-media/'), false);
    assert.equal(art.media[0].approval_present, true);
    assert.equal(Object.hasOwn(art.media[0], 'approval_ref'), false);
    const catholicContext = sqlite.prepare(`SELECT m.id,m.publication_state,m.content_version,m.content_hash,
        h.published_revision_id,r.content_hash AS artwork_revision_hash,
        sb.seo_version,sb.seo_hash
      FROM catalog_memberships m
      JOIN catalog_artworks a ON a.id=m.artwork_id
      JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
      JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id AND r.artwork_id=m.artwork_id
      JOIN catalog_membership_seo_bindings sb ON sb.membership_id=m.id
        AND sb.storefront_id=m.storefront_id
        AND sb.membership_content_version=m.content_version
        AND sb.membership_content_hash=m.content_hash
      WHERE a.stable_id='art-001' AND m.storefront_id=?`).get(CATHOLIC_STOREFRONT_ID);
    assert.deepEqual(art.command_context, {
      membership_id: catholicContext.id,
      expected_state: catholicContext.publication_state,
      expected_content_version: catholicContext.content_version,
      expected_content_hash: catholicContext.content_hash,
      artwork_revision_id: catholicContext.published_revision_id,
      artwork_revision_hash: catholicContext.artwork_revision_hash,
      expected_seo_version: null,
      expected_seo_hash: null
    });
    assert.equal('action' in art.command_context, false);
    assert.equal('target' in art.command_context, false);
    assert.equal(JSON.stringify(catholic.body).includes('legacy-catholic-baseline-v1'), false);
    assert.equal(JSON.stringify(catholic.body).includes('"approval_ref"'), false);
    assert.equal(JSON.stringify(catholic.body).includes('/catalog-media/'), false);
    const agreed = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview?storefront=catholic-christian&storefront=catholic-christian&storefront_key=CATHOLIC_CHRISTIAN');
    assert.equal(agreed.response.status, 200);
    assert.equal(agreed.body.storefront_slug, 'catholic-christian');
    assert.equal(agreed.body.storefront_key, 'CATHOLIC_CHRISTIAN');

    const hebrew = await request(DB, '/api/admin/storefronts/hebrew-jewish/catalog-preview');
    assert.equal(hebrew.response.status, 200);
    assert.equal(hebrew.body.total, 0);
    assert.deepEqual(hebrew.body.items, []);
    assert.equal(hebrew.body.empty_state, 'No catalog memberships are recorded for this storefront.');
    assert.equal(hebrew.body.counts.all, 0);
    assert.equal(hebrew.body.order_version, 0);

    const baselineArtworkId = sqlite.prepare("SELECT id FROM catalog_artworks WHERE stable_id='art-001'").get().id;
    membership(sqlite, {
      id: 'catholic-draft-mem1', artwork: '10000000-0000-5000-8000-000000000501', stable: 'draft-art-001',
      storefront: CATHOLIC_STOREFRONT_ID, slug: 'catholic-draft-001', title: 'Catholic draft preview',
      state: 'DRAFT', approval: null, description: 'Draft description', taxonomy: 'Draft taxonomy'
    });
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,width,height,byte_size,state)
      VALUES('catholicapproved01','10000000-0000-5000-8000-000000000501','legacy_public','/draft-approved.jpg','image/jpeg',10,20,30,'ready')`).run();
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
      VALUES('catholicunapproved','10000000-0000-5000-8000-000000000501','legacy_public','/draft-hidden.jpg','image/jpeg','ready')`).run();
    sqlite.prepare(`INSERT INTO catalog_media_assets(id,artwork_id,source_kind,legacy_path,mime_type,state)
      VALUES('hebrewapproved001',?,'legacy_public','/hebrew-only.jpg','image/jpeg','ready')`).run(baselineArtworkId);
    sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref,content_version)
      VALUES('mm-cath-approved','catholic-draft-mem1','catholicapproved01','Approved draft',0,1,'catholic-ok',4)`).run();
    sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref)
      VALUES('mm-cath-unapproved','catholic-draft-mem1','catholicunapproved','Unapproved draft',1,0,NULL)`).run();
    sqlite.prepare(`INSERT INTO catalog_memberships(id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash)
      VALUES('hebrew-preview-mem',?,?,'hebrew-preview-001','Hebrew preview membership','Hebrew description','Hebrew taxonomy','PUBLISHED',0,'en','ltr','hebrew-ok',2,?)`).run(baselineArtworkId, HEBREW_STOREFRONT_ID, 'd'.repeat(64));
    sqlite.prepare(`INSERT INTO catalog_membership_media(id,membership_id,media_asset_id,alt_text,sort_order,is_primary,approval_ref,content_version)
      VALUES('mm-hebrew-approved','hebrew-preview-mem','hebrewapproved001','Hebrew gallery',0,1,'hebrew-ok',5)`).run();
    membership(sqlite, {
      id: 'catholic-hidden-mem', artwork: '10000000-0000-5000-8000-000000000502', stable: 'hidden-art-001',
      storefront: CATHOLIC_STOREFRONT_ID, slug: 'catholic-hidden-001', title: 'Catholic unpublished preview',
      state: 'UNPUBLISHED', approval: 'hidden-ok', description: 'Hidden description', taxonomy: 'Hidden taxonomy'
    });
    sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
        id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
      ) VALUES('preview-archived-revision-0001','10000000-0000-5000-8000-000000000502',1,
        'Archived preview','{}',?,'preview-test')`).run('e'.repeat(64));
    sqlite.prepare(`INSERT INTO catalog_artwork_heads(
        artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version,archived_at
      ) VALUES('10000000-0000-5000-8000-000000000502','preview-archived-revision-0001',
        'preview-archived-revision-0001','preview-archived-revision-0001',1,unixepoch())`).run();

    const drafted = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview');
    const draft = drafted.body.items.find((item) => item.stable_id === 'draft-art-001');
    assert.equal(draft.publication_state, 'DRAFT');
    assert.equal(draft.store_position, 10);
    assert.equal(draft.approval_present, false);
    assert.equal(draft.command_context, null);
    assert.deepEqual(draft.media.map((photo) => photo.asset_id), ['catholicapproved01', 'catholicunapproved']);
    assert.equal(draft.media[0].display_url, '/api/admin/media/catholicapproved01/display');
    assert.equal(draft.media[0].approval_present, true);
    assert.equal(draft.media[0].content_version, 4);
    assert.equal(Object.hasOwn(draft.media[0], 'approval_ref'), false);
    assert.equal(JSON.stringify(drafted.body).includes('catholic-ok'), false);
    assert.equal(JSON.stringify(drafted.body).includes('Hebrew preview membership'), false);
    assert.equal(JSON.stringify(drafted.body).includes('hebrewapproved001'), false);
    assert.equal(drafted.body.counts.DRAFT, 1);
    assert.equal(drafted.body.counts.UNPUBLISHED, 1);

    sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
        id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
      ) VALUES('preview-unpublished-revision-0001','10000000-0000-5000-8000-000000000501',1,
        'Unpublished preview','{}',?,'preview-test')`).run('f'.repeat(64));
    sqlite.prepare(`INSERT INTO catalog_artwork_heads(
        artwork_id,working_revision_id,working_version
      ) VALUES('10000000-0000-5000-8000-000000000501','preview-unpublished-revision-0001',1)`).run();
    const unpublishedHead = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview');
    assert.equal(unpublishedHead.body.items.find((item) => item.stable_id === 'draft-art-001').command_context, null);

    const second = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview?page=2&page_size=500');
    assert.equal(second.body.page_size, 10);
    assert.deepEqual(second.body.items.map((item) => item.stable_id), ['hidden-art-001']);
    assert.equal(second.body.items[0].publication_state, 'UNPUBLISHED');
    assert.equal(second.body.items[0].store_position, 11);
    assert.equal(second.body.items[0].command_context, null);
    assert.equal(JSON.stringify(second.body).includes('hidden-ok'), false);
    assert.equal(JSON.stringify(second.body).includes('"approval_ref"'), false);

    membership(sqlite, {
      id: 'catholic-wrong-revision-mem', artwork: '10000000-0000-5000-8000-000000000503', stable: 'wrong-revision-art-001',
      storefront: CATHOLIC_STOREFRONT_ID, slug: 'zz-wrong-revision-001', title: 'Wrong revision preview',
      state: 'DRAFT', approval: null, description: 'Wrong revision description', taxonomy: 'Wrong revision taxonomy'
    });
    sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
        id,artwork_id,revision_number,title,snapshot_json,content_hash,actor
      ) VALUES('preview-wrong-working-revision-0001','10000000-0000-5000-8000-000000000503',1,
        'Wrong revision preview','{}',?,'preview-test')`).run('g'.repeat(64));
    sqlite.prepare(`INSERT INTO catalog_artwork_heads(
        artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
      ) VALUES('10000000-0000-5000-8000-000000000503','preview-wrong-working-revision-0001',?,?,1)`)
      .run(catholicContext.published_revision_id, catholicContext.published_revision_id);
    const wrongRevisionPage = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview?page=2');
    const wrongRevision = wrongRevisionPage.body.items.find((item) => item.stable_id === 'wrong-revision-art-001');
    assert.equal(wrongRevision.public_title, 'Wrong revision preview');
    assert.equal(wrongRevision.command_context, null);

    const hebrewAfter = await request(DB, '/api/admin/storefronts/hebrew-jewish/catalog-preview');
    assert.deepEqual(hebrewAfter.body.items.map((item) => item.public_title), ['Hebrew preview membership']);
    assert.equal(hebrewAfter.body.order_version, 1);
    assert.equal(hebrewAfter.body.items[0].store_position, 1);
    assert.deepEqual(hebrewAfter.body.items[0].media.map((photo) => photo.asset_id), ['hebrewapproved001']);
    assert.deepEqual(hebrewAfter.body.items[0].command_context, {
      membership_id: 'hebrew-preview-mem',
      expected_state: 'PUBLISHED',
      expected_content_version: 2,
      expected_content_hash: 'd'.repeat(64),
      artwork_revision_id: catholicContext.published_revision_id,
      artwork_revision_hash: catholicContext.artwork_revision_hash,
      expected_seo_version: null,
      expected_seo_hash: null
    });
    assert.equal(Object.hasOwn(hebrewAfter.body.items[0], 'approval_ref'), false);
    assert.equal(Object.hasOwn(hebrewAfter.body.items[0].media[0], 'approval_ref'), false);
    assert.equal(JSON.stringify(hebrewAfter.body).includes('hebrew-ok'), false);
    assert.equal(JSON.stringify(hebrewAfter.body).includes('"approval_ref"'), false);
    assert.equal(JSON.stringify(hebrewAfter.body).includes('Catholic draft preview'), false);

    const publicDraft = await entrypoint.default.fetch(new Request(`${storeOrigin}/api/catalog/draft-art-001`), environment(DB));
    assert.equal(publicDraft.status, 404);
    const publicSearch = await entrypoint.default.fetch(new Request(`${storeOrigin}/api/catalog?q=Hebrew%20preview%20membership`), environment(DB));
    const publicBody = await publicSearch.json();
    assert.equal(publicBody.total, 0);

    for (const path of [
      '/api/admin/storefronts/catholic/catalog-preview',
      '/api/admin/storefronts/CATHOLIC_CHRISTIAN/catalog-preview',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront=hebrew-jewish',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront_key=HEBREW_JEWISH',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront=catholic-christian&storefront=hebrew-jewish',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront=catholic-christian&storefront_key=HEBREW_JEWISH',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront_key=CATHOLIC_CHRISTIAN&storefront_key=HEBREW_JEWISH',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront=CATHOLIC_CHRISTIAN',
      '/api/admin/storefronts/catholic-christian/catalog-preview?storefront_key=catholic-christian',
      '/api/admin/storefronts/hebrew-jewish/catalog-preview?storefront=hebrew-jewish&storefront_key=CATHOLIC_CHRISTIAN',
      '/api/v1/admin/storefronts/catholic-christian/catalog-preview'
    ]) {
      const denied = await request(DB, path);
      assert.equal(denied.response.status, 404, path);
      assert.equal(JSON.stringify(denied.body).includes('Praying figure'), false, path);
      assert.equal(JSON.stringify(denied.body).includes('Hebrew preview membership'), false, path);
    }
    const foreignOrigin = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {origin: storeOrigin});
    assert.equal(foreignOrigin.response.status, 404);
    const before = sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n;
    const write = await request(DB, '/api/admin/storefronts/catholic-christian/catalog-preview', {method: 'POST', originHeader: adminOrigin});
    assert.equal(write.response.status, 404);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM catalog_memberships').get().n, before);
    await authenticatedModuleGraph(DB, tokenFor(ownerSubject));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
