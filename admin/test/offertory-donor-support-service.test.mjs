import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addOffertoryDonorSupportMessage,
  getOffertoryDonorSupportCase,
  openOffertoryDonorSupportCase,
  resolveOffertoryDonorSupportCase
} from '../src/offertory-donor-support-service.js';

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

test('Offertory donor support opens receipt corrections without erasing financial records', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const donor = {subject: 'donor-subject-0001', ownerSubject: 'donor-subject-0001'};
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-erase-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Please erase my gift',
    detailsSummary: 'Delete the donation',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1,
    eraseFinancialRecord: true
  }, donor), (error) => error.status === 409);

  await assert.rejects(() => openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-hebrew-0001',
    accountSubject: donor.subject,
    category: 'GENERAL',
    subjectSummary: 'Help please',
    detailsSummary: 'Question',
    storefrontKey: 'HEBREW_JEWISH'
  }, donor), (error) => error.status === 403);

  const opened = await openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-open-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Receipt name spelling',
    detailsSummary: 'Correct the legal name on receipt version 1',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1
  }, donor);
  assert.equal(opened.status, 'OPEN');
  assert.equal(opened.financial_record_erased, false);
  assert.equal(opened.live_email_sent, false);
  assert.equal(opened.receipt_version, 1);

  const replay = await openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-open-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Receipt name spelling',
    detailsSummary: 'Correct the legal name on receipt version 1',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1
  }, donor);
  assert.equal(replay.idempotent, true);

  const message = await addOffertoryDonorSupportMessage(DB, {
    requestId: 'offsup-msg-0001',
    caseId: opened.case_id,
    accountSubject: donor.subject,
    bodySummary: 'The middle initial should be A.'
  }, donor);
  assert.equal(message.author_role, 'DONOR');

  const resolved = await resolveOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-resolve-0001',
    caseId: opened.case_id,
    resolutionSummary: 'Issued corrected receipt version 2',
    correctedReceiptVersion: 2
  }, owner);
  assert.equal(resolved.status, 'RESOLVED');
  assert.equal(resolved.receipt_version, 2);
  assert.equal(resolved.financial_record_erased, false);

  const loaded = await getOffertoryDonorSupportCase(DB, {
    caseId: opened.case_id,
    accountSubject: donor.subject
  }, donor);
  assert.equal(loaded.status, 'RESOLVED');
  assert.equal(loaded.messages.length, 1);
  assert.equal(loaded.receipt_version, 2);

  await assert.rejects(() => getOffertoryDonorSupportCase(DB, {
    caseId: opened.case_id,
    accountSubject: donor.subject
  }, {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'}), (error) => error.status === 403);
});
