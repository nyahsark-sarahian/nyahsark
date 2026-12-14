import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createParishPost} from '../src/offertory-parish-content-service.js';
import {
  attachOffertoryParishContentSource,
  grantOffertoryParishPublisher,
  publishOffertoryParishPostAsPublisher,
  queueOffertoryParishSafeNotice,
  withdrawOffertoryParishPostAsPublisher
} from '../src/offertory-parish-content-moderation-service.js';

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

test('only authorized publishers publish with source audit; safe notices stay privacy-preserving', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const editor = {subject: 'editor-subject-0001', ownerSubject: 'owner-subject-0001'};
  const stranger = {subject: 'stranger-subject-0001', ownerSubject: 'owner-subject-0001'};

  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-mod-0001',
    publicSlug: 'st-moderation',
    displayName: 'St Moderation',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, owner);

  await grantOffertoryParishPublisher(DB, {
    requestId: 'offertory-publisher-grant-0001',
    parishId: parish.parish_id,
    subject: editor.subject
  }, owner);

  const draft = await createParishPost(DB, {
    requestId: 'offertory-post-mod-0001',
    parishId: parish.parish_id,
    postType: 'ANNOUNCEMENT',
    title: 'Parish schedule update',
    body: 'Mass times were reviewed for accuracy.'
  }, owner);
  assert.equal(draft.status, 'DRAFT');

  await assert.rejects(() => publishOffertoryParishPostAsPublisher(DB, {
    requestId: 'offertory-publish-stranger-0001',
    postId: draft.post_id,
    expectedVersion: 1
  }, stranger), (error) => error.status === 403);

  await assert.rejects(() => publishOffertoryParishPostAsPublisher(DB, {
    requestId: 'offertory-publish-nosource-0001',
    postId: draft.post_id,
    expectedVersion: 1
  }, editor), (error) => error.status === 409);

  const source = await attachOffertoryParishContentSource(DB, {
    requestId: 'offertory-source-0001',
    parishId: parish.parish_id,
    entityType: 'POST',
    entityId: draft.post_id,
    sourceLabel: 'Parish bulletin 2026-12-01',
    sourceAsOf: 1_901_000_000,
    nextReviewAt: 1_910_000_000
  }, editor);
  assert.equal(source.source_label, 'Parish bulletin 2026-12-01');

  const published = await publishOffertoryParishPostAsPublisher(DB, {
    requestId: 'offertory-publish-ok-0001',
    postId: draft.post_id,
    expectedVersion: 1
  }, editor);
  assert.equal(published.status, 'PUBLISHED');
  assert.equal(published.publisher_authorized, true);

  await assert.rejects(() => queueOffertoryParishSafeNotice(DB, {
    requestId: 'offertory-notice-leak-0001',
    parishId: parish.parish_id,
    topic: 'ANNOUNCEMENT',
    title: 'Donor receipt ready',
    body: 'Your pledge confirmation is available'
  }, editor), (error) => error.status === 409);

  const notice = await queueOffertoryParishSafeNotice(DB, {
    requestId: 'offertory-notice-ok-0001',
    parishId: parish.parish_id,
    topic: 'SCHEDULE_UPDATE',
    title: 'Schedule update available',
    body: 'Open the parish page for the current Mass schedule.'
  }, editor);
  assert.equal(notice.status, 'QUEUED');
  assert.equal(notice.contains_pastoral, false);
  assert.equal(notice.contains_donor, false);
  assert.equal(notice.live_email_sent, false);

  const withdrawn = await withdrawOffertoryParishPostAsPublisher(DB, {
    requestId: 'offertory-withdraw-ok-0001',
    postId: draft.post_id,
    expectedVersion: 2
  }, editor);
  assert.equal(withdrawn.status, 'WITHDRAWN');
});
