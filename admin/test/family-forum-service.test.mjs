import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  createFamilyPost,
  createFamilyPostComment,
  listFamilyPosts
} from '../src/family-forum-service.js';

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

test('family forum posts stay membership-gated and never infer faith', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-forum-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Forum Family'
  }, owner);
  const post = await createFamilyPost(DB, {
    requestId: 'family-post-0001',
    familyId: family.family_id,
    authorSubject: 'family-admin-0001',
    postKind: 'ANNOUNCEMENT',
    title: 'Reunion planning',
    bodyText: 'Synthetic announcement for members only'
  }, owner);
  assert.equal(post.visibility, 'FAMILY_ONLY');
  assert.equal(post.faith_inferred, false);
  const comment = await createFamilyPostComment(DB, {
    requestId: 'family-comment-0001',
    familyId: family.family_id,
    postId: post.post_id,
    authorSubject: 'family-admin-0001',
    bodyText: 'Thanks for posting'
  }, owner);
  assert.equal(comment.moderation_state, 'VISIBLE');
  const listed = await listFamilyPosts(DB, family.family_id, {
    subject: 'family-admin-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(listed.items.length, 1);
  const replay = await createFamilyPost(DB, {
    requestId: 'family-post-0001',
    familyId: family.family_id,
    authorSubject: 'family-admin-0001',
    postKind: 'ANNOUNCEMENT',
    title: 'Reunion planning',
    bodyText: 'Synthetic announcement for members only'
  }, owner);
  assert.equal(replay.idempotent, true);
});
