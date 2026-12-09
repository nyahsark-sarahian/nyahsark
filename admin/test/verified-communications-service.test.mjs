import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  checkVerifiedCommunication,
  openImpersonationReview,
  registerVerifiedAnnouncement
} from '../src/verified-communications-service.js';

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

test('verified communications authenticate codes and open impersonation reviews', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const announcement = await registerVerifiedAnnouncement(DB, {
    requestId: 'vcc-reg-0001',
    issuerSubject: 'diocese-issuer-0001',
    publicCode: 'NYAHS-VCC-2026-001',
    title: 'Advent parish notice',
    bodyText: 'Official Advent schedule announcement.',
    channelLabel: 'Diocese bulletin'
  }, owner);
  assert.equal(announcement.status, 'ACTIVE');
  const authentic = await checkVerifiedCommunication(DB, {
    requestId: 'vcc-check-0001',
    submittedCode: 'NYAHS-VCC-2026-001',
    checkerSubject: 'parish-user-0001'
  }, {subject: 'parish-user-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(authentic.result, 'AUTHENTIC');
  const unknown = await checkVerifiedCommunication(DB, {
    requestId: 'vcc-check-0002',
    submittedCode: 'NYAHS-VCC-UNKNOWN1',
    checkerSubject: 'parish-user-0001'
  }, {subject: 'parish-user-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(unknown.result, 'UNKNOWN');
  const review = await openImpersonationReview(DB, {
    requestId: 'vcc-review-0001',
    checkId: unknown.check_id,
    suspicionClass: 'IMPERSONATION',
    note: 'Suspected spoofed diocese message with no authentic code',
    reviewerSubject: 'owner-subject-0001'
  }, owner);
  assert.equal(review.status, 'OPEN');
  assert.equal(review.suspicion_class, 'IMPERSONATION');
});
