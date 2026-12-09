import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addArchiveLicenseTerm,
  addArchiveOwnershipEvidence,
  addArchivePermissionMessage,
  assertArchiveOwnership,
  decideArchivePermissionRequest,
  openArchivePermissionRequest,
  registerArchiveLicense,
  registerArchiveRightsWork,
  reviewArchiveOwnershipAssertion,
  runArchiveUseCheck
} from '../src/religious-archive-rights-service.js';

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

test('archive rights keeps ownership non-legal, permissions human-decided, and use checks nonguaranteed', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const work = await registerArchiveRightsWork(DB, {
    requestId: 'rgt-wrk-0001',
    publicSlug: 'demo-manuscript',
    title: 'Demo manuscript',
    workType: 'manuscript',
    creatorLabel: 'Unknown scribe'
  }, owner);

  await assert.rejects(() => assertArchiveOwnership(DB, {
    requestId: 'rgt-own-bad',
    workId: work.work_id,
    candidateOwnerLabel: 'Diocese demo',
    rightType: 'reproduction',
    basisSummary: 'Candidate chain',
    legalOwnershipClaimed: true
  }, owner), /legal ownership/);

  const assertion = await assertArchiveOwnership(DB, {
    requestId: 'rgt-own-0001',
    workId: work.work_id,
    candidateOwnerLabel: 'Diocese demo',
    rightType: 'reproduction',
    basisSummary: 'Candidate chain of title with gaps.'
  }, owner);
  assert.equal(assertion.legal_ownership_claimed, false);

  const evidence = await addArchiveOwnershipEvidence(DB, {
    requestId: 'rgt-evd-0001',
    assertionId: assertion.assertion_id,
    evidenceSummary: 'Transfer note excerpt.',
    sourceCitation: 'Archive box A-12',
    reliabilityNote: 'Partial and undated.'
  }, owner);
  assert.equal(evidence.status, 'RECORDED');

  const reviewed = await reviewArchiveOwnershipAssertion(DB, {
    requestId: 'rgt-rev-0001',
    assertionId: assertion.assertion_id,
    status: 'DISPUTED'
  }, owner);
  assert.equal(reviewed.status, 'DISPUTED');
  assert.equal(reviewed.legal_ownership_claimed, false);

  const permission = await openArchivePermissionRequest(DB, {
    requestId: 'rgt-prm-0001',
    workId: work.work_id,
    requesterSubject: 'researcher-subject-0001',
    intendedUseSummary: 'Scholarly exhibit catalog',
    territoryLabel: 'United States',
    termLabel: 'One year',
    mediaLabel: 'Print',
    audienceLabel: 'Academic'
  }, owner);
  await addArchivePermissionMessage(DB, {
    requestId: 'rgt-msg-0001',
    permissionRequestId: permission.permission_request_id,
    authorSubject: 'agent-subject-0001',
    messageSummary: 'Please confirm edition and page count.'
  }, owner);
  const decided = await decideArchivePermissionRequest(DB, {
    requestId: 'rgt-dec-0001',
    permissionRequestId: permission.permission_request_id,
    status: 'GRANTED'
  }, owner);
  assert.equal(decided.status, 'GRANTED');

  const license = await registerArchiveLicense(DB, {
    requestId: 'rgt-lic-0001',
    workId: work.work_id,
    title: 'Demo reproduction license',
    partyLabel: 'Diocese demo',
    status: 'ACTIVE'
  }, owner);
  await addArchiveLicenseTerm(DB, {
    requestId: 'rgt-trm-0001',
    licenseId: license.license_id,
    termSummary: 'Noncommercial scholarly print only.',
    restrictionClass: 'CONDITIONAL',
    clauseCitation: 'Clause 3.1'
  }, owner);

  await assert.rejects(() => runArchiveUseCheck(DB, {
    requestId: 'rgt-chk-bad',
    licenseId: license.license_id,
    proposedUseSummary: 'Commercial reprint',
    legalGuarantee: true
  }, owner), /legal guarantee/);

  const check = await runArchiveUseCheck(DB, {
    requestId: 'rgt-chk-0001',
    licenseId: license.license_id,
    proposedUseSummary: 'Commercial reprint'
  }, owner);
  assert.equal(check.result_status, 'CONDITIONAL');
  assert.equal(check.legal_guarantee, false);
});
