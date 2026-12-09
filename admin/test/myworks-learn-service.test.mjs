import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksEducationalResource,
  createMyWorksTestimony,
  listMyWorksEducationalResources,
  searchMyWorksTestimonies
} from '../src/myworks-learn-service.js';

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

test('myworks learn resources and testimonies stay catholic-scoped and searchable', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const resource = await createMyWorksEducationalResource(DB, {
    requestId: 'myw-edu-0001',
    publicSlug: 'advent-guide',
    title: 'Advent prayer guide',
    summary: 'A short Catholic guide for Advent prayer.',
    resourceKind: 'GUIDE'
  }, owner);
  assert.equal(resource.faith_scope, 'CATHOLIC');
  const testimony = await createMyWorksTestimony(DB, {
    requestId: 'myw-tes-0001',
    publicSlug: 'sister-hope-interview',
    title: 'Sister Hope on hospitality',
    subjectTags: ['hospitality', 'mercy'],
    speakerRole: 'SISTER',
    mediaRef: 'media/myworks/testimonies/sister-hope.mp4'
  }, owner);
  assert.equal(testimony.speaker_role, 'SISTER');
  const resources = await listMyWorksEducationalResources(DB);
  assert.equal(resources.items.length, 1);
  const found = await searchMyWorksTestimonies(DB, 'mercy');
  assert.equal(found.items.length, 1);
  assert.equal(found.items[0].testimony_id, testimony.testimony_id);
});
