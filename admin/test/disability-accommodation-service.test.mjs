import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  appealAccommodationDecision,
  createAccessibilityProfile,
  listAdaptedResources,
  publishAdaptedResource,
  recordAccommodationPlan,
  submitAccommodationRequest
} from '../src/disability-accommodation-service.js';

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

test('disability accommodation rejects diagnosis capture and autonomous decisions', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => createAccessibilityProfile(DB, {
    requestId: 'acc-bad-0001',
    preferencesSummary: 'I was diagnosed with X and need ICD-10 proof waived.',
    consent: true
  }, owner), /not diagnoses/);

  const profile = await createAccessibilityProfile(DB, {
    requestId: 'acc-prf-0001',
    ownerSubject: 'seeker-subject-0001',
    preferencesSummary: 'Prefer large-print materials and seating near the aisle.',
    barriersSummary: 'Printed bulletins are hard to read.',
    consent: true,
    consentVersion: 'consent-v1'
  }, owner);
  assert.equal(profile.diagnosis_captured, false);
  assert.equal(profile.private, true);

  const request = await submitAccommodationRequest(DB, {
    requestId: 'acc-req-0001',
    profileId: profile.profile_id,
    ownerSubject: 'seeker-subject-0001',
    orgId: 'parish-demo-0001',
    requestSummary: 'Request large-print worship aids for Sunday Mass.'
  }, owner);
  assert.equal(request.ai_decision, false);

  await assert.rejects(() => recordAccommodationPlan(DB, {
    requestId: 'acc-pln-bad',
    accommodationRequestId: request.accommodation_request_id,
    decision: 'APPROVED',
    reasonSummary: 'Automated approval',
    timelineSummary: 'Immediate',
    autonomous: true
  }, owner), /AI may not approve/);

  const plan = await recordAccommodationPlan(DB, {
    requestId: 'acc-pln-0001',
    accommodationRequestId: request.accommodation_request_id,
    decision: 'APPROVED',
    reasonSummary: 'Coordinator approved large-print aids.',
    deliveryOwnerSubject: 'owner-subject-0001',
    timelineSummary: 'Available next Sunday',
    autonomous: false
  }, owner);
  assert.equal(plan.appeal_available, true);

  const appealed = await appealAccommodationDecision(DB, {
    requestId: 'acc-apl-0001',
    accommodationRequestId: request.accommodation_request_id,
    reasonSummary: 'Also need electronic copy for a screen reader.'
  }, {subject: 'seeker-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(appealed.status, 'APPEALED');

  const resource = await publishAdaptedResource(DB, {
    requestId: 'acc-res-0001',
    publicSlug: 'mass-guide-large-print',
    title: 'Mass guide large print',
    topicLabel: 'Liturgy',
    formatLabel: 'large-print',
    accessibilityMetadata: '18pt serif, high contrast',
    versionLabel: 'v1',
    rightsStatus: 'CLEARED'
  }, owner);
  const listed = await listAdaptedResources(DB, {formatLabel: 'large-print'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].resource_id, resource.resource_id);
});
