import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getSacramentalRecordRequest,
  locateSacramentalCustodians,
  publishSacramentalCustodian,
  submitSacramentalRecordRequest
} from '../src/sacramental-records-service.js';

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

test('sacramental custodian locator and certificate requests never expose register contents', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const custodian = await publishSacramentalCustodian(DB, {
    requestId: 'sac-cus-0001',
    publicSlug: 'st-mark-archive',
    displayName: 'St. Mark Parish Archives',
    dioceseLabel: 'Demo Diocese',
    regionCode: 'US-NY',
    registerCoverage: 'BAPTISM',
    contactSummary: 'Registrar accepts baptism certificate requests by mail.'
  }, owner);
  const located = await locateSacramentalCustodians(DB, {
    regionCode: 'US-NY',
    registerCoverage: 'BAPTISM'
  });
  assert.equal(located.person_match_returned, false);
  assert.equal(located.items.length, 1);
  const request = await submitSacramentalRecordRequest(DB, {
    requestId: 'sac-req-0001',
    requesterSubject: 'requester-subject-01',
    custodianId: custodian.custodian_id,
    certificateType: 'BAPTISM',
    subjectGivenName: 'Anna',
    subjectFamilyName: 'Example',
    eventYear: 1990,
    purposeSummary: 'Marriage preparation paperwork.',
    authorityBasis: 'SELF',
    consentVersion: 'sac-consent-v1'
  }, owner);
  assert.equal(request.status, 'SUBMITTED');
  assert.equal(request.register_contents_exposed, false);
  const tracked = await getSacramentalRecordRequest(DB, request.record_request_id, owner);
  assert.equal(tracked.record_request_id, request.record_request_id);
  assert.equal(tracked.register_contents_exposed, false);
});
