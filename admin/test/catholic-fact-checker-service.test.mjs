import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listAuthoritySources,
  publishAuthoritySource,
  recordFactReview,
  submitFactClaim
} from '../src/catholic-fact-checker-service.js';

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

test('catholic fact checker keeps claims private and requires attributable human review', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const claim = await submitFactClaim(DB, {
    requestId: 'fac-clm-0001',
    submitterSubject: 'seeker-subject-0001',
    claimText: 'The Church teaches X about baptismal character.',
    contextNote: 'Heard in a parish talk.'
  }, owner);
  assert.equal(claim.public, false);
  assert.equal(claim.ai_authorized, false);
  const source = await publishAuthoritySource(DB, {
    requestId: 'fac-src-0001',
    publicSlug: 'catechism-excerpt-demo',
    title: 'Catechism excerpt',
    editionLabel: 'Demo edition',
    locator: 'CCC demo §1234',
    provenanceSummary: 'Approved registry entry for local testing only.'
  }, owner);
  const listed = await listAuthoritySources(DB, 'catechism');
  assert.equal(listed.items.length, 1);
  const review = await recordFactReview(DB, {
    requestId: 'fac-rev-0001',
    claimId: claim.claim_id,
    reviewerSubject: 'owner-subject-0001',
    evidenceStance: 'SUPPORTING',
    authoritySourceId: source.authority_source_id,
    decisionSummary: 'Cited source supports the claim with noted uncertainty about talk context.',
    uncertaintyNote: 'Parish talk wording was not recorded verbatim.'
  }, owner);
  assert.equal(review.status, 'RECORDED');
  assert.equal(review.ai_authorized, false);
});
