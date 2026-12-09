import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  captureManuscriptPage,
  createManuscriptTranslation,
  ingestManuscriptWork,
  recordManuscriptTranscription,
  verifyManuscriptTranscription
} from '../src/historical-manuscript-transcription-service.js';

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

test('manuscripts keep unaltered captures, suggestion-only machine text, and reviewed translations', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => ingestManuscriptWork(DB, {
    requestId: 'mss-wrk-bad',
    publicSlug: 'demo-codex',
    title: 'Demo codex',
    rightsLabel: 'Archive rights cleared',
    provenanceLabel: 'Diocesan archive gift 1890',
    sourceAltered: true
  }, owner), /must not be altered/);

  const work = await ingestManuscriptWork(DB, {
    requestId: 'mss-wrk-0001',
    publicSlug: 'demo-codex',
    title: 'Demo codex',
    rightsLabel: 'Archive rights cleared',
    provenanceLabel: 'Diocesan archive gift 1890'
  }, owner);
  assert.equal(work.source_altered, false);

  const page = await captureManuscriptPage(DB, {
    requestId: 'mss-pg-0001',
    manuscriptId: work.manuscript_id,
    pageOrder: 1,
    colorLabel: 'sRGB',
    scaleLabel: '1:1',
    imageHash: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
  }, owner);
  assert.equal(page.status, 'CAPTURED');

  const transcription = await recordManuscriptTranscription(DB, {
    requestId: 'mss-tr-0001',
    pageId: page.page_id,
    diplomaticText: 'In nomine Domini',
    normalizedText: 'In nomine Domini',
    uncertaintyNote: 'Ligature uncertain at end'
  }, owner);
  assert.equal(transcription.machine_suggestion_only, true);
  assert.equal(transcription.human_verified, false);

  const verified = await verifyManuscriptTranscription(DB, {
    requestId: 'mss-vr-0001',
    transcriptionId: transcription.transcription_id,
    humanVerified: true
  }, owner);
  assert.equal(verified.status, 'VERIFIED');

  await assert.rejects(() => createManuscriptTranslation(DB, {
    requestId: 'mss-tl-bad',
    transcriptionId: transcription.transcription_id,
    languageLabel: 'English',
    translationText: 'In the name of the Lord',
    uncertaintyNote: 'Literal rendering',
    illegibleClaim: true,
    humanReviewed: true
  }, owner), /illegible/);

  const translation = await createManuscriptTranslation(DB, {
    requestId: 'mss-tl-0001',
    transcriptionId: transcription.transcription_id,
    languageLabel: 'English',
    translationText: 'In the name of the Lord',
    uncertaintyNote: 'Literal rendering',
    humanReviewed: true
  }, owner);
  assert.equal(translation.human_reviewed, true);
  assert.equal(translation.illegible_claim, false);
});
