import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from '../src/storefront.js';
import {
  approveStorefrontQuoteProof,
  getStorefrontQuoteProof,
  priceStorefrontQuoteProof,
  submitStorefrontQuoteProof
} from '../src/storefront-quote-proof-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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

function seedMembership(sqlite, {id, storefrontId, slug, state}) {
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(`art-${id}`, `stable-${id}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','Proof Item','Custom','Devotional',8000,1,?,?,?)`).run(
    `rev-${id}`, `art-${id}`, JSON.stringify({title: 'Proof Item'}), 'a'.repeat(64), 'tester'
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    offered_for_sale,publication_state,content_version,content_hash,locale,direction
  ) VALUES(?,?,?,?,?,?,?,1,?,1,?,?,?)`).run(
    id, `art-${id}`, storefrontId, slug, 'Proof Item', 'Custom', 'Devotional',
    state, 'b'.repeat(64), 'en', 'ltr'
  );
}

test('Catholic quote proofs require acknowledgment, pricing, approval, and expire before checkout', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  seedMembership(sqlite, {
    id: 'membership-proof-0001',
    storefrontId: CATHOLIC_STOREFRONT_ID,
    slug: 'proof-item',
    state: 'PUBLISHED'
  });
  seedMembership(sqlite, {
    id: 'membership-proof-hebr',
    storefrontId: HEBREW_STOREFRONT_ID,
    slug: 'hebrew-proof',
    state: 'DRAFT'
  });

  await assert.rejects(() => submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-bad-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'MEMORIAL_MARKER',
    configuration: {size: '12x24', material: 'bronze'},
    personalizationText: 'In loving memory',
    cemeteryRestrictionAck: false
  }, OWNER), /Cemetery restriction/);

  await assert.rejects(() => submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-hebrew-0001',
    membershipId: 'membership-proof-hebr',
    proofKind: 'CUSTOM_ARTWORK',
    configuration: {notes: 'custom panel'}
  }, OWNER), /Catholic-storefront only/);

  const submitted = await submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-submit-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'ENGRAVING',
    configuration: {product: 'cross pendant', font: 'serif'},
    personalizationText: 'Faith Hope Love'
  }, OWNER);
  assert.equal(submitted.status, 'SUBMITTED');
  assert.equal(submitted.checkout_allowed, false);

  const priced = await priceStorefrontQuoteProof(DB, {
    requestId: 'qproof-price-0001',
    proofId: submitted.proof_id,
    pricedCents: 12500,
    leadTimeDays: 14
  }, OWNER, {now: 1_900_300_000});
  assert.equal(priced.status, 'PRICED');

  const approved = await approveStorefrontQuoteProof(DB, {
    requestId: 'qproof-approve-0001',
    proofId: submitted.proof_id
  }, OWNER, {now: 1_900_300_100});
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.checkout_allowed, true);

  const current = await getStorefrontQuoteProof(DB, submitted.proof_id, {now: 1_900_300_200});
  assert.equal(current.checkout_allowed, true);

  const expired = await getStorefrontQuoteProof(DB, submitted.proof_id, {now: priced.expires_at + 1});
  assert.equal(expired.status, 'EXPIRED');
  assert.equal(expired.checkout_allowed, false);

  const memorial = await submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-memorial-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'MEMORIAL_MARKER',
    configuration: {size: '12x24', material: 'bronze'},
    personalizationText: 'Rest in peace',
    cemeteryRestrictionAck: true
  }, OWNER);
  assert.equal(memorial.proof_kind, 'MEMORIAL_MARKER');
  assert.equal(memorial.cemetery_restriction_ack, true);

  const apparel = await submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-apparel-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'APPAREL',
    configuration: {size: 'L', color: 'navy', style: 'tee'}
  }, OWNER);
  assert.equal(apparel.proof_kind, 'APPAREL');

  const gift = await submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-gift-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'PERSONALIZED_GIFT',
    configuration: {product: 'ornament'},
    personalizationText: 'Grace'
  }, OWNER);
  assert.equal(gift.proof_kind, 'PERSONALIZED_GIFT');

  const replay = await submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-gift-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'PERSONALIZED_GIFT',
    configuration: {product: 'ornament'},
    personalizationText: 'Grace'
  }, OWNER);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.proof_id, gift.proof_id);

  await assert.rejects(() => submitStorefrontQuoteProof(DB, {
    requestId: 'qproof-gift-0001',
    membershipId: 'membership-proof-0001',
    proofKind: 'PERSONALIZED_GIFT',
    configuration: {product: 'ornament'},
    personalizationText: 'Changed'
  }, OWNER), /conflicts with the original request/);
});
