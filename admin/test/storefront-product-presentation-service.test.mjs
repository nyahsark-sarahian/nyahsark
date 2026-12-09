import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';
import {getStorefrontProductPresentation} from '../src/storefront-product-presentation-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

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
  };
}

function seedPublished(sqlite, {id, storefrontId, slug, state = 'PUBLISHED', withMedia = false}) {
  const artwork = `pres-art-${id}`;
  const revision = `pres-rev-${id}`;
  const membership = `pres-mem-${id}`;
  const revisionHash = '3'.repeat(64);
  const membershipHash = '4'.repeat(64);
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artwork, `art-${id.slice(-3)}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,base_price_cents,width_eighths,height_eighths,
    offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','Presentation','Pres',4200,96,72,1,?,?, 'test')`).run(
    revision, artwork,
    JSON.stringify({title: 'Presentation', material: 'oil on canvas', edition: 'unique', base_price_cents: 4200}),
    revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artwork, revision, state === 'PUBLISHED' ? revision : null, revision);
  sqlite.prepare('INSERT INTO catalog_inventory(artwork_id,physical_stock) VALUES(?,3)').run(artwork);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,content_version,content_hash
  ) VALUES(?,?,?,?,?,?,?, ?,1,'en','ltr',1,?)`).run(
    membership, artwork, storefrontId, slug, 'Presentation Piece', 'Approved copy', 'Devotional',
    state, membershipHash
  );
  if (withMedia) {
    const asset = `pres-asset-${id}`;
    sqlite.prepare(`INSERT INTO catalog_media_assets(
      id,artwork_id,source_kind,legacy_path,mime_type,state
    ) VALUES(?,?,'legacy_public',?,'image/jpeg','ready')`).run(asset, artwork, `/media/${slug}.jpg`);
    sqlite.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,sort_order,is_primary,content_version
    ) VALUES(?,?,?,?,0,1,1)`).run(`pres-media-${id}`, membership, asset, 'Primary gallery image');
  }
  return membership;
}

test('Product presentation returns gallery specs and missing-image placeholder without cross-store leakage', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  seedPublished(sqlite, {
    id: '001',
    storefrontId: CATHOLIC_STOREFRONT_ID,
    slug: 'presentation-piece',
    withMedia: true
  });
  seedPublished(sqlite, {
    id: '002',
    storefrontId: CATHOLIC_STOREFRONT_ID,
    slug: 'no-media-piece',
    withMedia: false
  });
  seedPublished(sqlite, {
    id: '003',
    storefrontId: HEBREW_STOREFRONT_ID,
    slug: 'hebrew-only-piece',
    state: 'DRAFT',
    withMedia: false
  });

  const presented = await getStorefrontProductPresentation(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    slug: 'presentation-piece'
  });
  assert.equal(presented.title, 'Presentation Piece');
  assert.equal(presented.gallery[0].role, 'PRIMARY');
  assert.equal(presented.gallery[0].missing, false);
  assert.equal(presented.specifications.material, 'oil on canvas');
  assert.equal(presented.specifications.width_eighths, 96);
  assert.equal(presented.specifications.stock_available, 3);
  assert.equal(presented.specifications.lead_time_guaranteed, false);

  const missing = await getStorefrontProductPresentation(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    slug: 'no-media-piece'
  });
  assert.equal(missing.gallery[0].role, 'PLACEHOLDER');
  assert.equal(missing.gallery[0].missing, true);

  await assert.rejects(() => getStorefrontProductPresentation(DB, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    slug: 'hebrew-only-piece'
  }), /Product not found/);

  await assert.rejects(() => getStorefrontProductPresentation(DB, {
    storefrontKey: 'HEBREW_JEWISH',
    slug: 'presentation-piece'
  }), /Product not found/);
});
