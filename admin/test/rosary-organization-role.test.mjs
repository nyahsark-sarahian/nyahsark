import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {
  getRosaryOrganizationFinanceSummary,
  grantRosaryOrganizationRole,
  registerRosaryOrganization,
  revokeRosaryOrganizationRole
} from '../src/rosary-organization-role-service.js';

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

test('rosary organization grants protect last owner and finance visibility', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const founder = await createRosaryAccount(DB, {
    requestId: 'rosary-acct-founder-0001',
    accountSubject: 'rosary-founder-0001',
    displayName: 'Founder'
  }, owner);
  const steward = await createRosaryAccount(DB, {
    requestId: 'rosary-acct-steward-0001',
    accountSubject: 'rosary-steward-0001',
    displayName: 'Steward'
  }, owner);

  const org = await registerRosaryOrganization(DB, {
    requestId: 'rosary-org-register-0001',
    founderAccountId: founder.account_id,
    publicSlug: 'st-rosary-parish',
    displayName: 'St Rosary Parish',
    sandboxBalanceMinor: 12_500,
    currency: 'USD'
  }, owner);

  const stewardGrant = await grantRosaryOrganizationRole(DB, {
    requestId: 'rosary-org-grant-steward-0001',
    organizationId: org.organization_id,
    accountId: steward.account_id,
    roleCode: 'STEWARD'
  }, owner);
  assert.equal(stewardGrant.role_code, 'STEWARD');

  await assert.rejects(() => getRosaryOrganizationFinanceSummary(DB, {
    organizationId: org.organization_id,
    accountId: steward.account_id
  }, {
    subject: 'rosary-steward-0001',
    ownerSubject: 'owner-subject-0001'
  }), (error) => error.status === 403);

  const financeGrant = await grantRosaryOrganizationRole(DB, {
    requestId: 'rosary-org-grant-finance-0001',
    organizationId: org.organization_id,
    accountId: steward.account_id,
    roleCode: 'FINANCE'
  }, owner);

  const summary = await getRosaryOrganizationFinanceSummary(DB, {
    organizationId: org.organization_id,
    accountId: steward.account_id
  }, {
    subject: 'rosary-steward-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(summary.sandbox_balance_minor, 12_500);
  assert.equal(summary.live_payment_executed, false);

  await assert.rejects(() => revokeRosaryOrganizationRole(DB, {
    requestId: 'rosary-org-revoke-owner-0001',
    grantId: org.owner_grant_id
  }, owner), (error) => error.status === 409);

  await revokeRosaryOrganizationRole(DB, {
    requestId: 'rosary-org-revoke-steward-0001',
    grantId: stewardGrant.grant_id
  }, owner);
  assert.equal(financeGrant.grant_id.length > 8, true);
});