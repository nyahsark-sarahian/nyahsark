import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getAccessibleMedia,
  listAccessibilityFactsForParish,
  publishAccessibilityFact,
  publishAccessibleMedia,
  submitAccommodationRequest
} from '../src/parish-accessibility-service.js';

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

test('parish accessibility facts, media, and accommodation requests stay catholic-scoped without availability promises', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const fact = await publishAccessibilityFact(DB, {
    requestId: 'acc-fact-0001',
    parishPublicId: 'parish-demo-0001',
    featureCategory: 'ENTRANCE',
    factSummary: 'Step-free entrance on Elm Street.',
    limitationsNote: 'Temporary construction may narrow the ramp.',
    verifiedOnDate: '2026-11-01'
  }, owner);
  assert.equal(fact.faith_scope, 'CATHOLIC');
  const facts = await listAccessibilityFactsForParish(DB, 'parish-demo-0001');
  assert.equal(facts.items.length, 1);
  const media = await publishAccessibleMedia(DB, {
    requestId: 'acc-media-0001',
    mediaPublicId: 'media-homily-0001',
    title: 'Sunday homily with captions',
    languageTag: 'en',
    captionStatus: 'PUBLISHED',
    transcriptStatus: 'PUBLISHED',
    mediaRef: 'media/parish/homily-2026-11-02.vtt'
  }, owner);
  assert.equal(media.caption_status, 'PUBLISHED');
  const fetched = await getAccessibleMedia(DB, 'media-homily-0001');
  assert.equal(fetched.media_id, media.media_id);
  const accommodation = await submitAccommodationRequest(DB, {
    requestId: 'acc-req-0001',
    parishPublicId: 'parish-demo-0001',
    requesterSubject: 'visitor-subject-01',
    needSummary: 'Reserved aisle seating near interpreter.',
    preferredContact: 'visitor@example.test',
    consentVersion: 'acc-consent-v1'
  }, owner);
  assert.equal(accommodation.status, 'SUBMITTED');
  assert.equal(accommodation.availability_promised, false);
});
