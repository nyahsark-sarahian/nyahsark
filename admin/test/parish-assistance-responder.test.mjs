import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {publishParishAssistanceTaxonomy} from '../src/parish-assistance-taxonomy-service.js';
import {
  createParishTaxonomyIntakeDraft,
  submitParishTaxonomyIntake
} from '../src/parish-assistance-taxonomy-intake-service.js';
import {
  recordParishResponderDisposition,
  revokeParishResponderCredential,
  verifyParishResponderCredential
} from '../src/parish-assistance-responder-service.js';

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

test('deacon cannot take priest-only intake; expired credential denied; no auto-assign', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const taxonomy = await publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-tax-responder-0001',
    versionLabel: 'responder-ten-v1'
  }, owner);
  const sacramental = taxonomy.categories.find((c) => c.stable_code === 'SACRAMENTAL_CARE');
  const draft = await createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-responder-0001',
    taxonomyCategoryId: sacramental.category_id,
    summary: 'Need anointing request'
  }, owner);
  const submitted = await submitParishTaxonomyIntake(DB, {
    requestId: 'parish-intake-responder-submit-0001',
    intakeRequestId: draft.intake_request_id
  }, owner);
  assert.equal(submitted.status, 'SUBMITTED');

  const deacon = await verifyParishResponderCredential(DB, {
    requestId: 'parish-cred-deacon-0001',
    responderSubject: 'deacon-subject-0001',
    roleCode: 'DEACON',
    jurisdictionLabel: 'Demo parish',
    expiresAt: 1_900_100_000,
    now: 1_900_000_000
  }, owner);
  await assert.rejects(() => recordParishResponderDisposition(DB, {
    requestId: 'parish-disp-deacon-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: deacon.credential_id,
    disposition: 'ACCEPTED',
    now: 1_900_000_050
  }, owner), (error) => error.status === 403);

  const priest = await verifyParishResponderCredential(DB, {
    requestId: 'parish-cred-priest-0001',
    responderSubject: 'priest-subject-0001',
    roleCode: 'PRIEST',
    jurisdictionLabel: 'Demo parish',
    expiresAt: 1_900_000_010,
    now: 1_900_000_000
  }, owner);
  await assert.rejects(() => recordParishResponderDisposition(DB, {
    requestId: 'parish-disp-expired-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: priest.credential_id,
    disposition: 'ACCEPTED',
    now: 1_900_000_020
  }, owner), (error) => error.status === 403);

  const freshPriest = await verifyParishResponderCredential(DB, {
    requestId: 'parish-cred-priest-0002',
    responderSubject: 'priest-subject-0002',
    roleCode: 'PRIEST',
    jurisdictionLabel: 'Demo parish',
    expiresAt: 1_900_100_000,
    now: 1_900_000_000
  }, owner);
  await assert.rejects(() => recordParishResponderDisposition(DB, {
    requestId: 'parish-disp-auto-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: freshPriest.credential_id,
    disposition: 'ACCEPTED',
    automaticAssignment: true,
    now: 1_900_000_050
  }, owner), (error) => error.status === 400);

  const accepted = await recordParishResponderDisposition(DB, {
    requestId: 'parish-disp-accept-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: freshPriest.credential_id,
    disposition: 'ACCEPTED',
    now: 1_900_000_050
  }, owner);
  assert.equal(accepted.disposition, 'ACCEPTED');
  assert.equal(accepted.automatic_assignment, false);

  const revoked = await revokeParishResponderCredential(DB, {
    requestId: 'parish-cred-revoke-0001',
    credentialId: freshPriest.credential_id
  }, owner);
  assert.equal(revoked.status, 'REVOKED');
});
