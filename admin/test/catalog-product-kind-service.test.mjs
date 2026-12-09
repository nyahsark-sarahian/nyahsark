import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';
import {
  assignCatalogMembershipProductKind,
  listCatalogMembershipsByProductKind
} from '../src/catalog-product-kind-service.js';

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

function seedMembership(sqlite, {id, storefrontId, slug, title, state}) {
  sqlite.prepare(`INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)`).run(`art-${id}`, `stable-${id}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin',?,?,?,1000,1,?,?,?)`).run(
    `rev-${id}`, `art-${id}`, title, 'desc', 'category',
    JSON.stringify({title}), 'a'.repeat(64), 'tester'
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    offered_for_sale,publication_state,content_version,content_hash,locale,direction
  ) VALUES(?,?,?,?,?,?,?,1,?,1,?,?,?)`).run(
    id, `art-${id}`, storefrontId, slug, title, 'Public description', 'Taxonomy',
    state, 'b'.repeat(64), 'en', 'ltr'
  );
}

test('Catholic product kinds classify memberships and exclude Hebrew storefronts', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  seedMembership(sqlite, {
    id: 'membership-rosary-0001',
    storefrontId: CATHOLIC_STOREFRONT_ID,
    slug: 'oak-rosary',
    title: 'Oak Rosary',
    state: 'PUBLISHED'
  });
  seedMembership(sqlite, {
    id: 'membership-hebrew-0001',
    storefrontId: HEBREW_STOREFRONT_ID,
    slug: 'hebrew-item',
    title: 'Hebrew fixture',
    state: 'DRAFT'
  });

  const assigned = await assignCatalogMembershipProductKind(DB, {
    requestId: 'catkind-rosary-0001',
    membershipId: 'membership-rosary-0001',
    kindCode: 'ROSARY'
  }, owner);
  assert.equal(assigned.kind_code, 'ROSARY');
  assert.equal(assigned.supports_variants, true);

  await assert.rejects(() => assignCatalogMembershipProductKind(DB, {
    requestId: 'catkind-hebrew-0001',
    membershipId: 'membership-hebrew-0001',
    kindCode: 'ROSARY'
  }, owner), /Catholic-storefront only/);

  const listed = await listCatalogMembershipsByProductKind(DB, 'ROSARY');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].storefront_slug, 'oak-rosary');

  const empty = await listCatalogMembershipsByProductKind(DB, 'JEWELRY');
  assert.equal(empty.items.length, 0);
});
