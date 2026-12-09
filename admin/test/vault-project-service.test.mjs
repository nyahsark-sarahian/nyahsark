import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addVaultMembership,
  createVaultProject,
  listVaultProjectsForSubject
} from '../src/vault-project-service.js';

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

test('vault projects secure memberships without inferring faith', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const project = await createVaultProject(DB, {
    requestId: 'vault-create-0001',
    ownerSubject: 'vault-owner-0001',
    publicSlug: 'sarahian-hardware',
    displayName: 'Sarahian hardware'
  }, owner);
  assert.equal(project.faith_inferred, false);
  const member = await addVaultMembership(DB, {
    requestId: 'vault-member-0001',
    projectId: project.project_id,
    accountSubject: 'vault-member-0001',
    role: 'MEMBER',
    actorSubject: 'vault-owner-0001'
  }, owner);
  assert.equal(member.role, 'MEMBER');
  const listed = await listVaultProjectsForSubject(DB, 'vault-member-0001', owner);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].faith_inferred, false);
});
