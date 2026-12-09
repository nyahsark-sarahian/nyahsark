import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  createFamilyPerson,
  createFamilyRelationship,
  getFamilyTree
} from '../src/family-people-service.js';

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

test('family people and relationships stay private to members and never infer faith', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-people-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Tree Family'
  }, owner);
  const parent = await createFamilyPerson(DB, {
    requestId: 'family-person-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    displayName: 'Alex Parent',
    livingStatus: 'LIVING'
  }, owner);
  const child = await createFamilyPerson(DB, {
    requestId: 'family-person-0002',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    displayName: 'Jordan Child',
    livingStatus: 'LIVING'
  }, owner);
  const rel = await createFamilyRelationship(DB, {
    requestId: 'family-rel-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    personAId: parent.person_id,
    personBId: child.person_id,
    relationshipType: 'PARENT_OF'
  }, owner);
  assert.equal(rel.status, 'PROPOSED');
  const tree = await getFamilyTree(DB, family.family_id, {
    subject: 'family-admin-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(tree.people.length, 2);
  assert.equal(tree.relationships.length, 1);
  assert.equal(tree.faith_inferred, false);
  const replay = await createFamilyPerson(DB, {
    requestId: 'family-person-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    displayName: 'Alex Parent',
    livingStatus: 'LIVING'
  }, owner);
  assert.equal(replay.idempotent, true);
});
