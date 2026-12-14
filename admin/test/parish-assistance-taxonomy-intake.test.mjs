import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {publishParishAssistanceTaxonomy} from '../src/parish-assistance-taxonomy-service.js';
import {
  createParishAssistanceDelegation,
  createParishTaxonomyIntakeDraft,
  getParishTaxonomyIntake,
  revokeParishAssistanceDelegation,
  submitParishTaxonomyIntake
} from '../src/parish-assistance-taxonomy-intake-service.js';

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
        for (const item of statements) out.push(await item.run());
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

test('taxonomy intake rejects client eligibility, expired delegation, and keeps live routing off', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const taxonomy = await publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-taxonomy-for-intake-0001',
    versionLabel: 'intake-ten-v1'
  }, owner);
  const categoryId = taxonomy.categories[0].category_id;

  await assert.rejects(() => createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-elig-0001',
    taxonomyCategoryId: categoryId,
    summary: 'Need sacramental care',
    clientEligibilityClaimed: true
  }, owner), (error) => error.status === 400);

  const selfDraft = await createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-self-0001',
    taxonomyCategoryId: categoryId,
    summary: 'Need sacramental care',
    preferredContactWindow: 'weekday mornings'
  }, owner);
  assert.equal(selfDraft.status, 'DRAFT');
  assert.equal(selfDraft.live_routing_enabled, false);
  assert.equal(selfDraft.client_eligibility_claimed, false);

  const submitted = await submitParishTaxonomyIntake(DB, {
    requestId: 'parish-intake-submit-0001',
    intakeRequestId: selfDraft.intake_request_id
  }, owner);
  assert.equal(submitted.status, 'SUBMITTED');
  assert.equal(submitted.assigned, false);
  assert.equal(submitted.live_routing_enabled, false);

  const listed = await getParishTaxonomyIntake(DB, selfDraft.intake_request_id, owner);
  assert.equal(listed.status, 'SUBMITTED');
  assert.equal(listed.protected_details_exposed, false);

  const delegation = await createParishAssistanceDelegation(DB, {
    requestId: 'parish-delegation-0001',
    grantorSubject: 'grantor-subject-0001',
    delegateSubject: 'delegate-subject-0001',
    subjectLabel: 'Parent',
    expiresAt: 1_900_000_100,
    now: 1_900_000_000
  }, owner);
  assert.equal(delegation.family_relationship_authority, false);

  await assert.rejects(() => createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-expired-0001',
    taxonomyCategoryId: categoryId,
    forSelf: false,
    requesterSubject: 'delegate-subject-0001',
    delegationId: delegation.delegation_id,
    summary: 'Delegate request',
    now: 1_900_000_200
  }, owner), (error) => error.status === 409);

  const fresh = await createParishAssistanceDelegation(DB, {
    requestId: 'parish-delegation-0002',
    grantorSubject: 'grantor-subject-0002',
    delegateSubject: 'delegate-subject-0002',
    subjectLabel: 'Sibling',
    expiresAt: 1_900_100_000,
    now: 1_900_000_000
  }, owner);
  const revoked = await revokeParishAssistanceDelegation(DB, {
    requestId: 'parish-delegation-revoke-0001',
    delegationId: fresh.delegation_id
  }, owner);
  assert.equal(revoked.status, 'REVOKED');
  await assert.rejects(() => createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-revoked-0001',
    taxonomyCategoryId: categoryId,
    forSelf: false,
    requesterSubject: 'delegate-subject-0002',
    delegationId: fresh.delegation_id,
    summary: 'Should fail',
    now: 1_900_000_050
  }, owner), (error) => error.status === 409);
});
