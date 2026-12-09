import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createAssistanceReferral,
  decideAssistanceReferral,
  publishMinistryProfile,
  recordTriageDecision,
  submitAssistanceTriageRequest
} from '../src/parish-assistance-triage-service.js';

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

test('parish assistance triage stays human-matched and consent-gated', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => submitAssistanceTriageRequest(DB, {
    requestId: 'triage-bad-0001',
    parishId: 'parish-demo-0001',
    needSummary: 'Immediate danger with a weapon in the home.',
    safeContactPreference: 'Call only after noon'
  }, owner), /emergency or human escalation/);

  const request = await submitAssistanceTriageRequest(DB, {
    requestId: 'triage-req-0001',
    parishId: 'parish-demo-0001',
    requesterSubject: 'seeker-subject-0001',
    needSummary: 'Need temporary food assistance this week.',
    safeContactPreference: 'Text preferred after 5pm',
    riskScreen: 'CLEAR'
  }, owner);
  assert.equal(request.aid_promised, false);

  const ministry = await publishMinistryProfile(DB, {
    requestId: 'triage-min-0001',
    publicSlug: 'st-demo-food-pantry',
    parishId: 'parish-demo-0001',
    displayName: 'St Demo Food Pantry',
    serviceArea: 'Local parish bounds',
    capacityNote: 'Weekday distribution; capacity limited'
  }, owner);

  await assert.rejects(() => recordTriageDecision(DB, {
    requestId: 'triage-dec-bad',
    triageRequestId: request.triage_request_id,
    ministryId: ministry.ministry_id,
    rationale: 'Auto match',
    autonomous: true
  }, owner), /autonomously/);

  const decision = await recordTriageDecision(DB, {
    requestId: 'triage-dec-0001',
    triageRequestId: request.triage_request_id,
    ministryId: ministry.ministry_id,
    rationale: 'Human match based on food need and parish pantry capacity.',
    autonomous: false
  }, owner);
  assert.equal(decision.autonomous, false);

  const referral = await createAssistanceReferral(DB, {
    requestId: 'triage-ref-0001',
    triageRequestId: request.triage_request_id,
    ministryId: ministry.ministry_id,
    consentVersion: 'consent-v1',
    sharedFields: ['need_summary', 'safe_contact_preference', 'parish_id']
  }, owner);
  assert.equal(referral.status, 'PENDING_CONSENT');
  assert.equal(referral.shared_fields.need_summary, 'Need temporary food assistance this week.');

  const approved = await decideAssistanceReferral(DB, {
    requestId: 'triage-ok-0001',
    referralId: referral.referral_id,
    decision: 'APPROVED'
  }, {subject: 'seeker-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.request_status, 'REFERRED');
  assert.equal(approved.aid_promised, false);
});
