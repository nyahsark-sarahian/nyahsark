import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  changeParishPost,
  changeParishServiceTime,
  createParishPost,
  createParishServiceTime,
  getPublicParishPosts,
  getPublicParishSchedule,
  listParishContent
} from '../src/offertory-parish-content-service.js';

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

async function setup() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const make = (n, slug, status) => createOffertoryParish(DB, {
    requestId: `offertory-parish-content-000${n}`,
    publicSlug: slug,
    displayName: `Parish ${slug}`,
    city: 'Rochester',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: status,
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, owner);
  const parish = await make(1, 'st-monica-content', 'DIRECTORY_VERIFIED');
  const hidden = await make(2, 'st-hidden-content', 'UNVERIFIED');
  return {sqlite, DB, owner, parish, hidden, donor: {subject: 'donor-subject-content-01', ownerSubject: owner.ownerSubject}};
}

test('parish Mass and confession times are owner-entered, versioned, and never shown as parish-confirmed', async () => {
  const {sqlite, DB, owner, parish, hidden, donor} = await setup();
  const base = {
    requestId: 'offertory-svc-create-0001', parishId: parish.parish_id, kind: 'MASS',
    weekday: 0, startMinute: 540, durationMinutes: 60, languageCode: 'en', locationNote: 'Main church'
  };
  await assert.rejects(() => createParishServiceTime(DB, base, donor), (error) => error.status === 403);
  await assert.rejects(() => createParishServiceTime(DB, {...base, kind: 'BINGO'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishServiceTime(DB, {...base, weekday: 7}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishServiceTime(DB, {...base, startMinute: 1440}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishServiceTime(DB, {...base, durationMinutes: 4}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishServiceTime(DB, {...base, languageCode: 'EN'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishServiceTime(DB, {...base, parishId: hidden.parish_id}, owner), (error) => error.status === 404);
  await assert.rejects(() => createParishServiceTime(DB, {...base, parishId: 'offertory-parish-missing-1'}, owner), (error) => error.status === 404);

  const mass = await createParishServiceTime(DB, base, owner);
  assert.equal(mass.status, 'ACTIVE');
  assert.equal(mass.version, 1);
  assert.equal(mass.parish_confirmed, false);
  assert.equal(mass.source, 'OWNER_ENTERED');
  const replay = await createParishServiceTime(DB, base, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.service_time_id, mass.service_time_id);
  await assert.rejects(() => createParishServiceTime(DB, {...base, startMinute: 600}, owner), (error) => error.status === 409);
  // A second request for the same active slot conflicts.
  await assert.rejects(() => createParishServiceTime(DB, {...base, requestId: 'offertory-svc-create-0002'}, owner), (error) => error.status === 409);
  const confession = await createParishServiceTime(DB, {
    requestId: 'offertory-svc-create-0003', parishId: parish.parish_id, kind: 'CONFESSION',
    weekday: 6, startMinute: 960, languageCode: 'es'
  }, owner);
  assert.equal(confession.duration_minutes, null);
  assert.equal(confession.location_note, null);

  const schedule = await getPublicParishSchedule(DB, 'st-monica-content');
  assert.equal(schedule.items.length, 2);
  assert.deepEqual(schedule.items.map((item) => item.kind), ['CONFESSION', 'MASS']);
  assert.equal(schedule.parish_confirmed, false);
  assert.match(schedule.notice, /not yet confirmed by the parish/);
  await assert.rejects(() => getPublicParishSchedule(DB, 'st-hidden-content'), (error) => error.status === 404);
  await assert.rejects(() => getPublicParishSchedule(DB, 'Bad Slug'), (error) => error.status === 404);

  await assert.rejects(() => changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0000', serviceTimeId: mass.service_time_id, expectedVersion: 1, action: 'RETIRE'
  }, donor), (error) => error.status === 403);
  const moved = await changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0001', serviceTimeId: mass.service_time_id, expectedVersion: 1,
    action: 'CHANGE_TIME', weekday: 0, startMinute: 600
  }, owner);
  assert.equal(moved.start_minute, 600);
  assert.equal(moved.duration_minutes, 60);
  assert.equal(moved.location_note, 'Main church');
  assert.equal(moved.version, 2);
  const movedReplay = await changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0001', serviceTimeId: mass.service_time_id, expectedVersion: 1,
    action: 'CHANGE_TIME', weekday: 0, startMinute: 600
  }, owner);
  assert.equal(movedReplay.idempotent, true);
  await assert.rejects(() => changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0002', serviceTimeId: mass.service_time_id, expectedVersion: 1, action: 'RETIRE'
  }, owner), (error) => error.status === 409 && error.details.code === 'PARISH_CONTENT_VERSION_CONFLICT' && error.details.current_version === 2);
  await assert.rejects(() => changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0003', serviceTimeId: mass.service_time_id, expectedVersion: 2, action: 'CHANGE_TIME', weekday: 9, startMinute: 600
  }, owner), (error) => error.status === 400);
  const clearedNote = await changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0004', serviceTimeId: mass.service_time_id, expectedVersion: 2,
    action: 'CHANGE_TIME', weekday: 0, startMinute: 600, locationNote: null, durationMinutes: null
  }, owner);
  assert.equal(clearedNote.location_note, null);
  assert.equal(clearedNote.duration_minutes, null);
  const retired = await changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0005', serviceTimeId: mass.service_time_id, expectedVersion: 3, action: 'RETIRE'
  }, owner);
  assert.equal(retired.status, 'RETIRED');
  await assert.rejects(() => changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0006', serviceTimeId: mass.service_time_id, expectedVersion: 4, action: 'CHANGE_TIME', weekday: 1, startMinute: 600
  }, owner), (error) => error.status === 409);
  await assert.rejects(() => changeParishServiceTime(DB, {
    requestId: 'offertory-svc-change-0007', serviceTimeId: 'offertory-svc-missing-0001', expectedVersion: 1, action: 'RETIRE'
  }, owner), (error) => error.status === 404);
  assert.equal((await getPublicParishSchedule(DB, 'st-monica-content')).items.length, 1);
  // A retired slot can be created again.
  const again = await createParishServiceTime(DB, {...base, requestId: 'offertory-svc-create-0004'}, owner);
  assert.equal(again.status, 'ACTIVE');

  const events = sqlite.prepare("SELECT action FROM offertory_parish_content_events WHERE entity_id=? ORDER BY version").all(mass.service_time_id);
  assert.deepEqual(events.map((event) => event.action), ['CREATE', 'CHANGE_TIME', 'CHANGE_TIME', 'RETIRE']);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_content_events SET action='RETIRE'").run(), /OFFERTORY_PARISH_CONTENT_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_parish_service_times').run(), /OFFERTORY_PARISH_SERVICE_TIME_RETAINED/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_service_times SET parish_confirmed=1,version=version+1").run(), /CHECK|constraint|RETIRED/i);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_service_times SET kind='CONFESSION',version=version+1").run(), /IMMUTABLE_FIELD/);
});

test('parish announcements and calendar events publish through a versioned draft workflow', async () => {
  const {sqlite, DB, owner, parish, hidden, donor} = await setup();
  const announcement = {
    requestId: 'offertory-post-create-0001', parishId: parish.parish_id, postType: 'ANNOUNCEMENT',
    title: 'Food drive', body: 'Bring canned goods to the hall.\r\n\r\n\r\nThank you!'
  };
  await assert.rejects(() => createParishPost(DB, announcement, donor), (error) => error.status === 403);
  await assert.rejects(() => createParishPost(DB, {...announcement, postType: 'SERMON'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {...announcement, title: ' '}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {...announcement, body: 'x'.repeat(2001)}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {...announcement, body: 'hidden\u202etext'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {...announcement, eventDate: '2026-12-24'}, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {...announcement, parishId: hidden.parish_id}, owner), (error) => error.status === 404);

  const draft = await createParishPost(DB, announcement, owner);
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.body, 'Bring canned goods to the hall.\n\nThank you!');
  assert.equal(draft.parish_confirmed, false);
  const replay = await createParishPost(DB, announcement, owner);
  assert.equal(replay.idempotent, true);
  await assert.rejects(() => createParishPost(DB, {...announcement, title: 'Changed'}, owner), (error) => error.status === 409);

  const event = await createParishPost(DB, {
    requestId: 'offertory-post-create-0002', parishId: parish.parish_id, postType: 'EVENT',
    title: 'Christmas Vigil', body: 'Vigil Mass and carols.', eventDate: '2026-12-24', startMinute: 1020
  }, owner);
  const later = await createParishPost(DB, {
    requestId: 'offertory-post-create-0003', parishId: parish.parish_id, postType: 'EVENT',
    title: 'Epiphany Blessing', body: 'Chalk blessing after Mass.', eventDate: '2027-01-06'
  }, owner);
  await assert.rejects(() => createParishPost(DB, {
    requestId: 'offertory-post-create-0004', parishId: parish.parish_id, postType: 'EVENT', title: 'No date', body: 'x'
  }, owner), (error) => error.status === 400);
  await assert.rejects(() => createParishPost(DB, {
    requestId: 'offertory-post-create-0005', parishId: parish.parish_id, postType: 'EVENT', title: 'Bad date', body: 'x', eventDate: '2026-02-30'
  }, owner), (error) => error.status === 400);

  // Drafts are not public.
  assert.equal((await getPublicParishPosts(DB, 'st-monica-content')).items.length, 0);
  for (const [index, post] of [draft, event, later].entries()) {
    await changeParishPost(DB, {
      requestId: `offertory-post-change-010${index}`, postId: post.post_id, expectedVersion: 1, action: 'PUBLISH'
    }, owner);
  }
  const all = await getPublicParishPosts(DB, 'st-monica-content');
  assert.deepEqual(all.items.map((item) => item.title), ['Food drive', 'Christmas Vigil', 'Epiphany Blessing']);
  assert.equal(all.parish_confirmed, false);
  const upcoming = await getPublicParishPosts(DB, 'st-monica-content', {from: '2027-01-01'});
  assert.deepEqual(upcoming.items.map((item) => item.title), ['Food drive', 'Epiphany Blessing']);
  await assert.rejects(() => getPublicParishPosts(DB, 'st-monica-content', {from: '01/01/2027'}), (error) => error.status === 400);
  await assert.rejects(() => getPublicParishPosts(DB, 'st-hidden-content'), (error) => error.status === 404);

  // Edit keeps unspecified fields, compares the version, and refuses date fields on announcements.
  const edited = await changeParishPost(DB, {
    requestId: 'offertory-post-change-0200', postId: event.post_id, expectedVersion: 2, action: 'EDIT', title: 'Christmas Eve Vigil'
  }, owner);
  assert.equal(edited.title, 'Christmas Eve Vigil');
  assert.equal(edited.event_date, '2026-12-24');
  assert.equal(edited.start_minute, 1020);
  assert.equal(edited.version, 3);
  const timeCleared = await changeParishPost(DB, {
    requestId: 'offertory-post-change-0201', postId: event.post_id, expectedVersion: 3, action: 'EDIT', startMinute: null
  }, owner);
  assert.equal(timeCleared.start_minute, null);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0202', postId: event.post_id, expectedVersion: 2, action: 'EDIT', title: 'Stale'
  }, owner), (error) => error.status === 409 && error.details.code === 'PARISH_CONTENT_VERSION_CONFLICT' && error.details.current_version === 4);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0203', postId: draft.post_id, expectedVersion: 2, action: 'EDIT', eventDate: '2027-02-02'
  }, owner), (error) => error.status === 400);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0204', postId: draft.post_id, expectedVersion: 2, action: 'EDIT'
  }, owner), (error) => error.status === 400);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0205', postId: draft.post_id, expectedVersion: 2, action: 'PUBLISH'
  }, owner), (error) => error.status === 409);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0206', postId: draft.post_id, expectedVersion: 2, action: 'WITHDRAW'
  }, donor), (error) => error.status === 403);

  const withdrawn = await changeParishPost(DB, {
    requestId: 'offertory-post-change-0207', postId: draft.post_id, expectedVersion: 2, action: 'WITHDRAW'
  }, owner);
  assert.equal(withdrawn.status, 'WITHDRAWN');
  const withdrawnReplay = await changeParishPost(DB, {
    requestId: 'offertory-post-change-0207', postId: draft.post_id, expectedVersion: 2, action: 'WITHDRAW'
  }, owner);
  assert.equal(withdrawnReplay.idempotent, true);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0208', postId: draft.post_id, expectedVersion: 3, action: 'EDIT', title: 'Revive'
  }, owner), (error) => error.status === 409);
  await assert.rejects(() => changeParishPost(DB, {
    requestId: 'offertory-post-change-0209', postId: 'offertory-post-missing-0001', expectedVersion: 1, action: 'PUBLISH'
  }, owner), (error) => error.status === 404);
  assert.deepEqual((await getPublicParishPosts(DB, 'st-monica-content')).items.map((item) => item.title), ['Christmas Eve Vigil', 'Epiphany Blessing']);

  // Owner view includes every status; the trail and database locks hold.
  const content = await listParishContent(DB, parish.parish_id);
  assert.equal(content.posts.length, 3);
  assert.ok(content.posts.some((post) => post.status === 'WITHDRAWN'));
  await assert.rejects(() => listParishContent(DB, ''), (error) => error.status === 400);
  const events = sqlite.prepare("SELECT action FROM offertory_parish_content_events WHERE entity_id=? ORDER BY version").all(draft.post_id);
  assert.deepEqual(events.map((entry) => entry.action), ['CREATE', 'PUBLISH', 'WITHDRAW']);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_parish_posts').run(), /OFFERTORY_PARISH_POST_RETAINED/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_posts SET status='PUBLISHED',version=version+1 WHERE id=?").run(draft.post_id), /OFFERTORY_PARISH_POST_WITHDRAWN/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_posts SET post_type='ANNOUNCEMENT',version=version+1 WHERE id=?").run(event.post_id), /IMMUTABLE_FIELD/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_parish_posts SET status='DRAFT',version=version+1 WHERE id=?").run(event.post_id), /STATUS_TRANSITION/);
});
