import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {createFamilyPerson} from '../src/family-people-service.js';
import {createFamilyArchiveRecord, listFamilyArchiveRecords} from '../src/family-archive-service.js';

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

test('family archive records stay membership-scoped without faith inference', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-arch-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Archive Family'
  }, owner);
  const person = await createFamilyPerson(DB, {
    requestId: 'family-arch-person-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    displayName: 'Alex Ancestor',
    livingStatus: 'DECEASED'
  }, owner);
  const birth = await createFamilyArchiveRecord(DB, {
    requestId: 'family-arch-0001',
    familyId: family.family_id,
    personId: person.person_id,
    recordType: 'BIRTH',
    title: 'Birth certificate',
    objectKey: 'families/archive-family/birth-alex.pdf',
    note: 'County clerk scan',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(birth.record_type, 'BIRTH');
  const diploma = await createFamilyArchiveRecord(DB, {
    requestId: 'family-arch-0002',
    familyId: family.family_id,
    personId: person.person_id,
    recordType: 'DIPLOMA',
    title: 'High school diploma',
    note: 'Scanned diploma',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(diploma.record_type, 'DIPLOMA');
  const listed = await listFamilyArchiveRecords(DB, family.family_id, {
    subject: 'family-admin-0001',
    ownerSubject: 'owner-subject-0001'
  }, {recordType: 'BIRTH'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].record_id, birth.record_id);
});
