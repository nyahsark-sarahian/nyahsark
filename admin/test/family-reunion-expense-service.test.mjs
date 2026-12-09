import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {createFamilyReunion, rsvpFamilyReunion} from '../src/family-reunion-service.js';
import {
  distributeFamilyReunionExpense,
  listFamilyReunionExpenses,
  recordFamilyReunionExpense
} from '../src/family-reunion-expense-service.js';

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

test('family reunion expenses distribute equitably among YES RSVPs without payment side effects', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-exp-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Expense Family'
  }, owner);
  const reunion = await createFamilyReunion(DB, {
    requestId: 'family-exp-reu-0001',
    familyId: family.family_id,
    title: 'Expense reunion',
    createdBySubject: 'family-admin-0001'
  }, owner);
  for (const [requestId, accountSubject] of [
    ['family-exp-rsvp-a', 'member-alpha-0001'],
    ['family-exp-rsvp-b', 'member-bravo-0001'],
    ['family-exp-rsvp-c', 'member-charlie-01']
  ]) {
    await rsvpFamilyReunion(DB, {
      requestId,
      reunionId: reunion.reunion_id,
      response: 'YES',
      guestCount: 1,
      accountSubject
    }, owner);
  }
  const expense = await recordFamilyReunionExpense(DB, {
    requestId: 'family-exp-rec-0001',
    reunionId: reunion.reunion_id,
    label: 'Pavilion rental',
    amountCents: 100,
    currencyCode: 'USD',
    recordedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(expense.status, 'RECORDED');
  assert.equal(expense.amount_cents, 100);
  const distributed = await distributeFamilyReunionExpense(DB, {
    requestId: 'family-exp-dist-0001',
    expenseId: expense.expense_id
  }, owner);
  assert.equal(distributed.status, 'DISTRIBUTED');
  assert.equal(distributed.shares.length, 3);
  assert.equal(distributed.shares.reduce((sum, row) => sum + row.share_cents, 0), 100);
  assert.deepEqual(distributed.shares.map((row) => row.share_cents).sort((a, b) => a - b), [33, 33, 34]);
  const listed = await listFamilyReunionExpenses(DB, reunion.reunion_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].status, 'DISTRIBUTED');
  const replay = await distributeFamilyReunionExpense(DB, {
    requestId: 'family-exp-dist-0001',
    expenseId: expense.expense_id
  }, owner);
  assert.equal(replay.idempotent, true);
});
