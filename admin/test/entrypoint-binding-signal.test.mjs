import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');

const origin = 'https://nyahsark.com';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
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
          const results = [];
          for (const statement of statements) results.push(await statement.run());
          sqlite.exec('COMMIT');
          return results;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      },
      async exec(sql) { sqlite.exec(sql); return {count: 0}; }
    }
  };
}

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: origin,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    DB
  };
}

function republishVerifiedArtwork(sqlite) {
  const current = sqlite.prepare(`SELECT a.id AS artwork_id,h.working_revision_id,h.working_version,r.revision_number
    FROM catalog_artworks a
    JOIN catalog_artwork_heads h ON h.artwork_id=a.id
    JOIN catalog_artwork_revisions r ON r.id=h.working_revision_id
    WHERE a.stable_id='art-001'`).get();
  const asset = sqlite.prepare(`SELECT id AS asset_id FROM catalog_media_assets
    WHERE artwork_id=? ORDER BY id LIMIT 1`).get(current.artwork_id).asset_id;
  const revision = 'signal-republished-revision-0001';
  const snapshot = {
    title: 'Republished signal fixture',
    description: 'A safe replacement revision used to verify operational mismatch reporting.',
    category: 'Sacred Art',
    base_price_cents: null,
    width_eighths: null,
    height_eighths: null,
    offered_for_sale: false,
    photos: [],
    configurations: []
  };
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
      id,artwork_id,revision_number,parent_revision_id,source,title,description,category,
      offered_for_sale,snapshot_json,content_hash,actor
    ) VALUES(?,?,?,?, 'admin',?,?,?,0,?,?,'signal-test')`).run(
    revision,
    current.artwork_id,
    Number(current.revision_number) + 1,
    current.working_revision_id,
    snapshot.title,
    snapshot.description,
    snapshot.category,
    JSON.stringify(snapshot),
    'signal-republished-revision-hash-0001'
  );
  sqlite.prepare(`INSERT INTO catalog_revision_photos(revision_id,asset_id,position,is_main,alt_text)
    VALUES(?,?,0,1,'Republished signal fixture')`).run(revision, asset);
  sqlite.prepare(`UPDATE catalog_artwork_heads
    SET working_revision_id=?,published_revision_id=?,last_published_revision_id=?,working_version=?
    WHERE artwork_id=?`).run(
    revision,
    revision,
    revision,
    Number(current.working_version) + 1,
    current.artwork_id
  );
}

test('startup emits a bounded operational signal for a stale verified binding while the public read stays closed', async () => {
  const {sqlite, DB} = database();
  resetSchemaReadinessForTest();
  entrypoint.resetEntrypointReadinessForTest();
  const initial = await entrypoint.default.fetch(new Request(`${origin}/api/catalog`), environment(DB));
  assert.equal(initial.status, 200);
  assert.equal((await initial.json()).items.some((item) => item.id === 'art-001'), true);

  republishVerifiedArtwork(sqlite);
  entrypoint.resetEntrypointReadinessForTest();
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args);
  let response;
  try {
    response = await entrypoint.default.fetch(new Request(`${origin}/api/catalog`), environment(DB));
  } finally {
    console.warn = originalWarn;
  }

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {error: 'Catalog temporarily unavailable'});
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][0], 'nyahsark_publication_binding_mismatch');
  assert.deepEqual(JSON.parse(warnings[0][1]), {
    mismatch_count: 1,
    stable_ids: ['art-001'],
    truncated: false
  });

  const bounded = [];
  const signal = entrypoint.reportPublicationBindingMismatches({
    mismatch_count: 2_000_000,
    mismatched: [
      {stable_id: 'art-002', public_title: 'must not be logged'},
      {stable_id: 'unsafe identifier with spaces', public_description: 'must not be logged'}
    ]
  }, {warn: (...args) => bounded.push(args)});
  assert.deepEqual(signal, {mismatch_count: 1_000_000, stable_ids: ['art-002'], truncated: true});
  assert.equal(JSON.stringify(bounded).includes('must not be logged'), false);

  entrypoint.resetEntrypointReadinessForTest();
  resetSchemaReadinessForTest();
});
