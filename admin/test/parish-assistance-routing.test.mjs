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
import {verifyParishResponderCredential} from '../src/parish-assistance-responder-service.js';
import {
  confirmParishRoutingAssignment,
  listParishRoutingQueue,
  proposeParishRoutingAssignment,
  reassignParishRoutingAssignment
} from '../src/parish-assistance-routing-service.js';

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

test('routing proposals require human confirm; race and stale role blocked', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const taxonomy = await publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-tax-routing-0001',
    versionLabel: 'routing-ten-v1'
  }, owner);
  const category = taxonomy.categories.find((c) => c.stable_code === 'GENERAL_PASTORAL');
  const draft = await createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-routing-0001',
    taxonomyCategoryId: category.category_id,
    summary: 'Need pastoral conversation'
  }, owner);
  await submitParishTaxonomyIntake(DB, {
    requestId: 'parish-intake-routing-submit-0001',
    intakeRequestId: draft.intake_request_id
  }, owner);

  const queue = await listParishRoutingQueue(DB);
  assert.equal(queue.count, 1);
  assert.equal(queue.automatic_assignment, false);
  assert.equal(queue.items[0].sensitive_narrative_exposed, false);

  const deacon = await verifyParishResponderCredential(DB, {
    requestId: 'parish-cred-routing-deacon-0001',
    responderSubject: 'deacon-routing-0001',
    roleCode: 'DEACON',
    jurisdictionLabel: 'Demo',
    expiresAt: 1_900_100_000,
    now: 1_900_000_000
  }, owner);
  const priest = await verifyParishResponderCredential(DB, {
    requestId: 'parish-cred-routing-priest-0001',
    responderSubject: 'priest-routing-0001',
    roleCode: 'PRIEST',
    jurisdictionLabel: 'Demo',
    expiresAt: 1_900_100_000,
    now: 1_900_000_000
  }, owner);

  await assert.rejects(() => proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-auto-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: deacon.credential_id,
    automaticAssignment: true,
    now: 1_900_000_050
  }, owner), (error) => error.status === 400);

  const proposal = await proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-propose-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: deacon.credential_id,
    now: 1_900_000_050
  }, owner);
  assert.equal(proposal.status, 'PROPOSED');
  assert.equal(proposal.committed, false);

  await assert.rejects(() => confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-stale-0001',
    proposalId: proposal.proposal_id,
    expectedVersion: 99,
    now: 1_900_000_060
  }, owner), (error) => error.status === 409);

  const confirmed = await confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-confirm-0001',
    proposalId: proposal.proposal_id,
    expectedVersion: 1,
    now: 1_900_000_060
  }, owner);
  assert.equal(confirmed.status, 'ACTIVE');
  assert.equal(confirmed.automatic_assignment, false);

  const confirmReplay = await confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-confirm-0001',
    proposalId: proposal.proposal_id,
    expectedVersion: 1,
    now: 1_900_000_065
  }, owner);
  assert.equal(confirmReplay.idempotent, true);
  assert.equal(confirmReplay.assignment_id, confirmed.assignment_id);

  await assert.rejects(() => confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-confirm-0001',
    proposalId: proposal.proposal_id,
    expectedVersion: 2,
    now: 1_900_000_065
  }, owner), (error) => error.status === 409);

  const proposalReplay = await proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-propose-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: deacon.credential_id,
    now: 1_900_000_065
  }, owner);
  assert.equal(proposalReplay.idempotent, true);
  assert.equal(proposalReplay.proposal_id, proposal.proposal_id);

  await assert.rejects(() => proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-propose-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: priest.credential_id,
    now: 1_900_000_065
  }, owner), (error) => error.status === 409);

  await assert.rejects(() => confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-race-0001',
    proposalId: proposal.proposal_id,
    expectedVersion: 1,
    now: 1_900_000_070
  }, owner), (error) => error.status === 409);

  const reassigned = await reassignParishRoutingAssignment(DB, {
    requestId: 'parish-route-reassign-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: priest.credential_id,
    reason: 'Coordinator reassignment',
    now: 1_900_000_080
  }, owner);
  assert.equal(reassigned.previous_revoked, true);
  assert.equal(reassigned.status, 'ACTIVE');

  const reassignReplay = await reassignParishRoutingAssignment(DB, {
    requestId: 'parish-route-reassign-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: priest.credential_id,
    reason: 'Coordinator reassignment',
    now: 1_900_000_090
  }, owner);
  assert.equal(reassignReplay.idempotent, true);
  assert.equal(reassignReplay.assignment_id, reassigned.assignment_id);

  await assert.rejects(() => reassignParishRoutingAssignment(DB, {
    requestId: 'parish-route-reassign-0001',
    intakeRequestId: draft.intake_request_id,
    credentialId: priest.credential_id,
    reason: 'Changed reassignment reason',
    now: 1_900_000_090
  }, owner), (error) => error.status === 409);

  const priestOnlyCategory = taxonomy.categories.find((c) => c.stable_code === 'SACRAMENTAL_CARE');
  const priestOnlyDraft = await createParishTaxonomyIntakeDraft(DB, {
    requestId: 'parish-intake-priest-only-0001',
    taxonomyCategoryId: priestOnlyCategory.category_id,
    summary: 'Need sacramental care'
  }, owner);
  await submitParishTaxonomyIntake(DB, {
    requestId: 'parish-intake-priest-submit-0001',
    intakeRequestId: priestOnlyDraft.intake_request_id
  }, owner);

  await assert.rejects(() => proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-priest-deacon-0001',
    intakeRequestId: priestOnlyDraft.intake_request_id,
    credentialId: deacon.credential_id,
    now: 1_900_000_100
  }, owner), (error) => error.status === 403);

  const priestProposal = await proposeParishRoutingAssignment(DB, {
    requestId: 'parish-route-priest-propose-0001',
    intakeRequestId: priestOnlyDraft.intake_request_id,
    credentialId: priest.credential_id,
    now: 1_900_000_100
  }, owner);
  await confirmParishRoutingAssignment(DB, {
    requestId: 'parish-route-priest-confirm-0001',
    proposalId: priestProposal.proposal_id,
    expectedVersion: 1,
    now: 1_900_000_110
  }, owner);

  await assert.rejects(() => reassignParishRoutingAssignment(DB, {
    requestId: 'parish-route-priest-reassign-0001',
    intakeRequestId: priestOnlyDraft.intake_request_id,
    credentialId: deacon.credential_id,
    reason: 'Ineligible role change',
    now: 1_900_000_120
  }, owner), (error) => error.status === 403);
  const retained = sqlite.prepare(
    `SELECT a.credential_id FROM parish_routing_assignments a
     WHERE a.intake_request_id=? AND a.status='ACTIVE'`
  ).get(priestOnlyDraft.intake_request_id);
  assert.equal(retained.credential_id, priest.credential_id);
});
