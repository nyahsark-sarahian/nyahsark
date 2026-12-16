import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAssignment} from '../src/artisan-assignment-service.js';
import {
  authorizeArtisanVideoDownload,
  grantArtisanVideoAccess,
  publishArtisanInstructionalVideo,
  getArtisanWorkProgress,
  listArtisanWorkProgress,
  recordArtisanWorkProgress
} from '../src/artisan-video-progress-service.js';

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

test('artisan instructional videos require authorized download and progress stays participant-owned', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const participant = {subject: 'participant-sub-0001', ownerSubject: 'owner-subject-0001'};
  const stranger = {subject: 'stranger-subject-001', ownerSubject: 'owner-subject-0001'};

  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-video-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, owner);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-for-video-0001',
    participantId: person.participant_id,
    title: 'Paint-by-number panel',
    summary: 'Follow numbered regions with simplified steps.'
  }, owner);

  const video = await publishArtisanInstructionalVideo(DB, {
    requestId: 'artisan-vid-0001',
    assignmentId: offered.assignment_id,
    title: 'Brush technique overview',
    objectKey: 'private/artisan/videos/brush-overview-001',
    accessibilityCaption: 'Large captions describing each brush step',
    abilityMatchLabel: 'Large-brush beginner'
  }, owner);
  assert.equal(video.private_object, true);
  assert.equal(video.status, 'PUBLISHED');

  await assert.rejects(() => authorizeArtisanVideoDownload(DB, video.video_id, stranger), /not authorized/);

  await grantArtisanVideoAccess(DB, {
    requestId: 'artisan-vag-0001',
    videoId: video.video_id,
    participantSubject: participant.subject
  }, owner);

  const authorized = await authorizeArtisanVideoDownload(DB, video.video_id, participant);
  assert.equal(authorized.authorized, true);
  assert.equal(authorized.via, 'GRANT');

  const progress = await recordArtisanWorkProgress(DB, {
    requestId: 'artisan-prg-0001',
    assignmentId: offered.assignment_id,
    progressPercent: 40,
    noteSummary: 'Completed sky regions'
  }, participant);
  assert.equal(progress.status, 'IN_PROGRESS');
  assert.equal(progress.progress_percent, 40);
  const listed = await listArtisanWorkProgress(DB, participant);
  assert.equal(listed.items[0].progress_id, progress.progress_id);
  assert.equal(listed.public_ranking, false);
  const opened = await getArtisanWorkProgress(DB, progress.progress_id, participant);
  assert.equal(opened.progress_percent, 40);
  await assert.rejects(
    () => getArtisanWorkProgress(DB, progress.progress_id, stranger),
    (error) => error.status === 403
  );
  assert.equal((await listArtisanWorkProgress(DB, stranger)).state, 'empty');
});
