import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {createFamilyPerson} from '../src/family-people-service.js';
import {
  createFamilyMediaItem,
  enqueueFamilyOccasionNotice,
  listFamilyMediaItems,
  listFamilyOccasionNotices
} from '../src/family-media-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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

async function readyFamily() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const family = await createFamilySpace(DB, {
    requestId: 'family-media-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Media Family'
  }, owner);
  const person = await createFamilyPerson(DB, {
    requestId: 'family-media-person-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    displayName: 'Alex Ancestor',
    livingStatus: 'LIVING'
  }, owner);
  return {DB, family, person};
}

test('T-FAM-04-T05/T06/T07/T13 media metadata and in-app occasion notices stay sandbox', async () => {
  const {DB, family, person} = await readyFamily();

  const photo = await createFamilyMediaItem(DB, {
    requestId: 'family-media-photo-0001',
    familyId: family.family_id,
    personId: person.person_id,
    mediaKind: 'PHOTO',
    title: 'Grandparents at the lake',
    note: 'Caption only. Scan stays off-platform.',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(photo.media_kind, 'PHOTO');
  assert.equal(photo.file_bytes_stored, false);
  assert.equal(photo.live_storage, false);
  assert.equal(photo.youtube_video_id, null);

  await assert.rejects(() => createFamilyMediaItem(DB, {
    requestId: 'family-media-photo-bytes',
    familyId: family.family_id,
    mediaKind: 'PHOTO',
    title: 'Would upload bytes',
    note: 'Refused',
    file: 'binary',
    uploadedBySubject: 'family-admin-0001'
  }, owner), (error) => error.status === 400);

  const video = await createFamilyMediaItem(DB, {
    requestId: 'family-media-video-0001',
    familyId: family.family_id,
    mediaKind: 'VIDEO',
    title: 'Reunion clip pointer',
    note: 'Metadata only.',
    objectKey: 'families/media-family/reunion-clip',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(video.media_kind, 'VIDEO');
  assert.equal(video.object_key, 'families/media-family/reunion-clip');
  assert.equal(video.live_storage, false);

  const youtube = await createFamilyMediaItem(DB, {
    requestId: 'family-media-yt-0001',
    familyId: family.family_id,
    mediaKind: 'YOUTUBE_UNLISTED',
    title: 'Unlisted reunion film',
    note: 'Private family watch only.',
    youtubeVideoId: 'https://youtu.be/UnlstVid_01',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(youtube.media_kind, 'YOUTUBE_UNLISTED');
  assert.equal(youtube.listing_status, 'UNLISTED');
  assert.equal(youtube.youtube_video_id, 'UnlstVid_01');
  assert.equal(youtube.embed_src, 'https://www.youtube-nocookie.com/embed/UnlstVid_01');
  assert.equal(youtube.live_storage, false);

  const replay = await createFamilyMediaItem(DB, {
    requestId: 'family-media-yt-0001',
    familyId: family.family_id,
    mediaKind: 'YOUTUBE_UNLISTED',
    title: 'Unlisted reunion film',
    note: 'Private family watch only.',
    youtubeVideoId: 'https://youtu.be/UnlstVid_01',
    uploadedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.media_id, youtube.media_id);

  await assert.rejects(() => createFamilyMediaItem(DB, {
    requestId: 'family-media-yt-public',
    familyId: family.family_id,
    mediaKind: 'YOUTUBE_UNLISTED',
    title: 'Public listing refused',
    note: 'Not stored',
    youtubeVideoId: 'UnlstVid_02',
    listingStatus: 'PUBLIC',
    uploadedBySubject: 'family-admin-0001'
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => createFamilyMediaItem(DB, {
    requestId: 'family-media-hebrew',
    familyId: family.family_id,
    mediaKind: 'PHOTO',
    title: 'Hebrew goods not invented',
    note: 'Refused',
    storefrontKey: 'HEBREW_JEWISH',
    uploadedBySubject: 'family-admin-0001'
  }, owner), (error) => error.status === 403);

  const listed = await listFamilyMediaItems(DB, family.family_id, owner);
  assert.equal(listed.items.length, 3);
  assert.equal(listed.file_bytes_stored, false);

  const birthday = await enqueueFamilyOccasionNotice(DB, {
    requestId: 'family-occ-bday-0001',
    familyId: family.family_id,
    personId: person.person_id,
    occasionKind: 'BIRTHDAY',
    occursOn: '2026-04-12',
    createdBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(birthday.occasion_kind, 'BIRTHDAY');
  assert.equal(birthday.channel, 'IN_APP');
  assert.equal(birthday.live_email_sent, false);
  assert.equal(birthday.live_push_sent, false);

  await assert.rejects(() => enqueueFamilyOccasionNotice(DB, {
    requestId: 'family-occ-email',
    familyId: family.family_id,
    personId: person.person_id,
    occasionKind: 'ANNIVERSARY',
    occursOn: '2026-06-01',
    liveEmailSent: true,
    createdBySubject: 'family-admin-0001'
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => enqueueFamilyOccasionNotice(DB, {
    requestId: 'family-occ-sms',
    familyId: family.family_id,
    personId: person.person_id,
    occasionKind: 'ANNIVERSARY',
    occursOn: '2026-06-01',
    channel: 'EMAIL',
    createdBySubject: 'family-admin-0001'
  }, owner), (error) => error.status === 400);

  const anniversary = await enqueueFamilyOccasionNotice(DB, {
    requestId: 'family-occ-ann-0001',
    familyId: family.family_id,
    personId: person.person_id,
    occasionKind: 'ANNIVERSARY',
    occursOn: '2026-06-01',
    createdBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(anniversary.occasion_kind, 'ANNIVERSARY');

  const notices = await listFamilyOccasionNotices(DB, family.family_id, owner);
  assert.equal(notices.items.length, 2);
  assert.equal(notices.live_email_sent, false);
});
