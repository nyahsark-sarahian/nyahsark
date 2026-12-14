import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksMercyOpportunity,
  createMyWorksVolunteerSignup
} from '../src/myworks-mercy-opportunity-service.js';
import {
  assignMyWorksVolunteer,
  previewMyWorksCharityGift,
  reviewMyWorksVolunteerEligibility,
  withdrawMyWorksVolunteerInterest
} from '../src/myworks-volunteer-review-service.js';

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

test('MyWorks interest is not assignment; AI eligibility refused; gift preview never pays', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const opportunity = await createMyWorksMercyOpportunity(DB, {
    requestId: 'myworks-opp-review-0001',
    publicSlug: 'feed-the-hungry',
    workCategory: 'CORPORAL',
    title: 'Feed the Hungry',
    summary: 'Parish meal packing',
    capacity: 10
  }, owner);
  const signup = await createMyWorksVolunteerSignup(DB, {
    requestId: 'myworks-signup-review-0001',
    opportunityId: opportunity.opportunity_id,
    volunteerSubject: 'volunteer-subject-0001'
  }, owner);
  assert.equal(signup.status, 'REQUESTED');

  await assert.rejects(() => reviewMyWorksVolunteerEligibility(DB, {
    requestId: 'myworks-review-ai-0001',
    signupId: signup.signup_id,
    decision: 'ELIGIBLE',
    aiEligibilityDetermination: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => assignMyWorksVolunteer(DB, {
    requestId: 'myworks-assign-early-0001',
    signupId: signup.signup_id
  }, owner), (error) => error.status === 409);

  const interest = await reviewMyWorksVolunteerEligibility(DB, {
    requestId: 'myworks-review-interest-0001',
    signupId: signup.signup_id,
    decision: 'INTEREST_ONLY'
  }, owner);
  assert.equal(interest.assignment, false);
  assert.equal(interest.ai_eligibility_determination, false);

  const eligible = await reviewMyWorksVolunteerEligibility(DB, {
    requestId: 'myworks-review-eligible-0001',
    signupId: signup.signup_id,
    decision: 'ELIGIBLE'
  }, owner);
  assert.equal(eligible.decision, 'ELIGIBLE');

  const assigned = await assignMyWorksVolunteer(DB, {
    requestId: 'myworks-assign-0001',
    signupId: signup.signup_id
  }, owner);
  assert.equal(assigned.assignment, true);
  assert.equal(assigned.signup_status, 'CONFIRMED');

  const gift = await previewMyWorksCharityGift(DB, {
    requestId: 'myworks-gift-0001',
    opportunityId: opportunity.opportunity_id,
    amountMinor: 2500,
    currency: 'USD'
  }, owner);
  assert.equal(gift.status, 'PREVIEW');
  assert.equal(gift.live_payment_executed, false);
  assert.equal(gift.affects_volunteer_eligibility, false);
  assert.equal(gift.confirmed, false);

  const withdrawn = await withdrawMyWorksVolunteerInterest(DB, {
    requestId: 'myworks-withdraw-0001',
    signupId: signup.signup_id
  }, owner);
  assert.equal(withdrawn.decision, 'WITHDRAWN');
  assert.equal(withdrawn.future_interest_cancelled, true);
});
