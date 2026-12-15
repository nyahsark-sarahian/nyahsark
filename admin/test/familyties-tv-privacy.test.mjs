import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {routeError} from '../src/http.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  createFamilyTvRoom,
  getFamilyTvRoomSnapshot,
  inviteFamilyTvRoomHousehold
} from '../src/familyties-tv-room-service.js';
import {
  getFamilyTvRoomPrivacy,
  previewFamilyTvRoomRecording,
  publishFamilyTvRoomCaption,
  setFamilyTvRoomPrivacy
} from '../src/familyties-tv-privacy-service.js';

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

test('TV room privacy keeps recording off and stores caption metadata only', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const host = await createFamilySpace(DB, {
    requestId: 'family-space-tv-priv-0001',
    displayName: 'Host Family'
  }, owner);
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-room-priv-0001',
    familySpaceId: host.family_id,
    title: 'Privacy demo'
  }, owner);

  await assert.rejects(() => setFamilyTvRoomPrivacy(DB, {
    requestId: 'family-tv-privacy-bad-0001',
    roomId: room.room_id,
    liveRecording: true
  }, owner), (error) => error.status === 400);

  const privacy = await setFamilyTvRoomPrivacy(DB, {
    requestId: 'family-tv-privacy-0001',
    roomId: room.room_id,
    captionsEnabled: true,
    recordingConsentRequired: true
  }, owner);
  assert.equal(privacy.recording_default_off, true);
  assert.equal(privacy.live_recording_executed, false);

  const caption = await publishFamilyTvRoomCaption(DB, {
    requestId: 'family-tv-caption-0001',
    roomId: room.room_id,
    languageCode: 'en',
    label: 'English captions',
    trackRef: 'sandbox://captions/en-room-demo.vtt'
  }, owner);
  assert.equal(caption.media_bytes_stored, false);

  const preview = await previewFamilyTvRoomRecording(DB, {
    requestId: 'family-tv-record-prev-0001',
    roomId: room.room_id
  }, owner);
  assert.equal(preview.status, 'PREVIEW_ONLY');
  assert.equal(preview.live_recording_executed, false);

  const snapshot = await getFamilyTvRoomPrivacy(DB, room.room_id, owner);
  assert.equal(snapshot.privacy.recording_default_off, true);
  assert.equal(snapshot.captions.length, 1);
});

test('TV room reads require the exact active household membership without exposing room existence', async (t) => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const hostActor = {subject: 'tv-host-subject-0001', ownerSubject: owner.subject};
  const guestActor = {subject: 'tv-guest-subject-0001', ownerSubject: owner.subject};
  const foreignActor = {subject: 'tv-foreign-subject-0001', ownerSubject: owner.subject};
  const hostFamily = await createFamilySpace(DB, {
    requestId: 'family-tv-read-host-family-0001',
    creatorSubject: hostActor.subject,
    displayName: 'Room host family'
  }, owner);
  const guestFamily = await createFamilySpace(DB, {
    requestId: 'family-tv-read-guest-family-0001',
    creatorSubject: guestActor.subject,
    displayName: 'Invited guest family'
  }, owner);
  await createFamilySpace(DB, {
    requestId: 'family-tv-read-foreign-family-0001',
    creatorSubject: foreignActor.subject,
    displayName: 'Foreign family'
  }, owner);
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-read-room-0001',
    familySpaceId: hostFamily.family_id,
    title: 'Private household room'
  }, hostActor);
  await setFamilyTvRoomPrivacy(DB, {
    requestId: 'family-tv-read-privacy-0001',
    roomId: room.room_id,
    captionsEnabled: true,
    recordingConsentRequired: true
  }, hostActor);
  await publishFamilyTvRoomCaption(DB, {
    requestId: 'family-tv-read-caption-0001',
    roomId: room.room_id,
    languageCode: 'en',
    label: 'Private room captions',
    trackRef: 'sandbox://captions/private-room.vtt'
  }, hostActor);
  await inviteFamilyTvRoomHousehold(DB, {
    requestId: 'family-tv-read-invite-0001',
    roomId: room.room_id,
    householdFamilyId: guestFamily.family_id
  }, hostActor);

  assert.equal((await getFamilyTvRoomSnapshot(DB, room.room_id, hostActor)).host_subject, hostActor.subject);
  assert.equal((await getFamilyTvRoomSnapshot(DB, room.room_id, owner)).room_id, room.room_id);
  assert.equal((await getFamilyTvRoomSnapshot(DB, room.room_id, guestActor)).room_id, room.room_id);
  assert.equal((await getFamilyTvRoomPrivacy(DB, room.room_id, guestActor)).captions.length, 1);

  const deniedSql = [];
  const observedDB = {
    prepare(sql) {
      deniedSql.push(sql);
      return DB.prepare(sql);
    }
  };
  const captureError = async (action) => {
    let caught;
    try {
      await action();
    } catch (error) {
      caught = error;
    }
    assert.ok(caught);
    return caught;
  };
  const foreignSnapshotError = await captureError(
    () => getFamilyTvRoomSnapshot(observedDB, room.room_id, foreignActor)
  );
  const foreignPrivacyError = await captureError(
    () => getFamilyTvRoomPrivacy(observedDB, room.room_id, foreignActor)
  );
  const missingRoomId = 'fttvroom-missing-private-room-0001';
  const missingSnapshotError = await captureError(
    () => getFamilyTvRoomSnapshot(DB, missingRoomId, foreignActor)
  );
  const missingPrivacyError = await captureError(
    () => getFamilyTvRoomPrivacy(DB, missingRoomId, foreignActor)
  );
  assert.deepEqual(
    {status: foreignSnapshotError.status, message: foreignSnapshotError.message},
    {status: missingSnapshotError.status, message: missingSnapshotError.message}
  );
  assert.deepEqual(
    {status: foreignPrivacyError.status, message: foreignPrivacyError.message},
    {status: missingPrivacyError.status, message: missingPrivacyError.message}
  );
  assert.equal(foreignSnapshotError.status, 404);
  assert.equal(foreignPrivacyError.status, 404);
  assert.equal(deniedSql.some((sql) => sql.includes('family_tv_room_caption_tracks')), false);
  assert.equal(deniedSql.some((sql) => sql.includes('ORDER BY COALESCE(seat_number')), false);

  const anonymous = {};
  const anonymousSnapshotError = await captureError(
    () => getFamilyTvRoomSnapshot(DB, room.room_id, anonymous)
  );
  const anonymousMissingSnapshotError = await captureError(
    () => getFamilyTvRoomSnapshot(DB, missingRoomId, anonymous)
  );
  const anonymousPrivacyError = await captureError(
    () => getFamilyTvRoomPrivacy(DB, room.room_id, anonymous)
  );
  const anonymousMissingPrivacyError = await captureError(
    () => getFamilyTvRoomPrivacy(DB, missingRoomId, anonymous)
  );
  assert.deepEqual(
    {status: anonymousSnapshotError.status, message: anonymousSnapshotError.message},
    {status: anonymousMissingSnapshotError.status, message: anonymousMissingSnapshotError.message}
  );
  assert.deepEqual(
    {status: anonymousPrivacyError.status, message: anonymousPrivacyError.message},
    {status: anonymousMissingPrivacyError.status, message: anonymousMissingPrivacyError.message}
  );
  assert.equal(anonymousSnapshotError.status, 401);
  assert.equal(anonymousPrivacyError.status, 401);

  sqlite.prepare('UPDATE family_spaces SET status=\'SUSPENDED\' WHERE id=?').run(guestFamily.family_id);
  await assert.rejects(
    () => getFamilyTvRoomSnapshot(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );
  await assert.rejects(
    () => getFamilyTvRoomPrivacy(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );
  sqlite.prepare('UPDATE family_spaces SET status=\'ACTIVE\' WHERE id=?').run(guestFamily.family_id);

  sqlite.prepare(
    `UPDATE family_memberships SET status='REVOKED'
     WHERE family_id=? AND account_subject=?`
  ).run(guestFamily.family_id, guestActor.subject);
  await assert.rejects(
    () => getFamilyTvRoomSnapshot(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );
  await assert.rejects(
    () => getFamilyTvRoomPrivacy(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );

  sqlite.prepare(
    `UPDATE family_memberships SET status='ACTIVE'
     WHERE family_id=? AND account_subject=?`
  ).run(guestFamily.family_id, guestActor.subject);
  sqlite.prepare(
    `UPDATE family_tv_room_memberships SET status='REMOVED'
     WHERE room_id=? AND household_family_id=?`
  ).run(room.room_id, guestFamily.family_id);
  await assert.rejects(
    () => getFamilyTvRoomSnapshot(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );
  await assert.rejects(
    () => getFamilyTvRoomPrivacy(DB, room.room_id, guestActor),
    (error) => error.status === 404 && error.message === 'TV room not found'
  );
  assert.equal((await getFamilyTvRoomSnapshot(DB, room.room_id, hostActor)).room_id, room.room_id);
  assert.equal((await getFamilyTvRoomPrivacy(DB, room.room_id, owner)).captions.length, 1);
});

test('TV room privacy mutation authorizes before room state and settings writes', async (t) => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const hostActor = {subject: 'privacy-set-host-0001', ownerSubject: owner.subject};
  const memberActor = {subject: 'privacy-set-member-0001', ownerSubject: owner.subject};
  const foreignActor = {subject: 'privacy-set-foreign-0001', ownerSubject: owner.subject};
  const hostFamily = await createFamilySpace(DB, {
    requestId: 'family-tv-privacy-set-family-0001',
    creatorSubject: hostActor.subject,
    displayName: 'Privacy settings host family'
  }, owner);
  sqlite.prepare(
    `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
     VALUES(?,?,?,'MEMBER','ACTIVE',?)`
  ).run(
    'family-tv-privacy-set-member-id-0001',
    hostFamily.family_id,
    memberActor.subject,
    '2'.repeat(64)
  );
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-privacy-set-room-0001',
    familySpaceId: hostFamily.family_id,
    title: 'Private settings room'
  }, hostActor);
  const captureError = async (action) => {
    let caught;
    try {
      await action();
    } catch (error) {
      caught = error;
    }
    assert.ok(caught);
    const response = routeError(caught);
    return {
      status: response.status,
      headers: [...response.headers.entries()],
      body: await response.text()
    };
  };
  const setPrivacy = (requestId, roomId, actor, captionsEnabled = true) => setFamilyTvRoomPrivacy(DB, {
    requestId,
    roomId,
    captionsEnabled,
    recordingConsentRequired: true
  }, actor);
  const privacyState = () => ({
    commands: sqlite.prepare('SELECT COUNT(*) AS count FROM family_tv_privacy_commands').get().count,
    roomStatus: sqlite.prepare('SELECT status FROM family_tv_rooms WHERE id=?').get(room.room_id).status,
    settings: sqlite.prepare(
      `SELECT captions_enabled,recording_consent_required,recording_default_off,
              recording_active,live_recording_executed,content_hash
       FROM family_tv_room_privacy_settings WHERE room_id=?`
    ).get(room.room_id) ?? null
  });

  const missingWire = await captureError(() => setPrivacy(
    'family-tv-privacy-set-missing-0001',
    'fttvroom-missing-privacy-set-0001',
    foreignActor
  ));
  assert.equal(missingWire.status, 404);
  assert.equal(missingWire.body, '{"error":"TV room not found"}');
  const initialState = privacyState();
  assert.equal(initialState.settings, null);
  assert.deepEqual(await captureError(() => setPrivacy(
    'family-tv-privacy-set-foreign-0001',
    room.room_id,
    foreignActor
  )), missingWire);
  assert.deepEqual(privacyState(), initialState);

  sqlite.prepare("UPDATE family_spaces SET status='SUSPENDED' WHERE id=?").run(hostFamily.family_id);
  assert.deepEqual(await captureError(() => setPrivacy(
    'family-tv-privacy-set-suspended-member-0001',
    room.room_id,
    memberActor
  )), missingWire);
  assert.deepEqual(privacyState(), initialState);
  sqlite.exec(`CREATE TRIGGER family_tv_privacy_set_test_failure
    BEFORE INSERT ON family_tv_privacy_commands
    WHEN NEW.action='SET_PRIVACY'
    BEGIN SELECT RAISE(ABORT,'TEST_PRIVACY_COMMAND_FAILURE'); END`);
  await assert.rejects(
    () => setPrivacy('family-tv-privacy-set-host-0001', room.room_id, hostActor),
    /TEST_PRIVACY_COMMAND_FAILURE/
  );
  assert.deepEqual(privacyState(), initialState);
  sqlite.exec('DROP TRIGGER family_tv_privacy_set_test_failure');
  const hostPrivacy = await setPrivacy(
    'family-tv-privacy-set-host-0001',
    room.room_id,
    hostActor
  );
  assert.equal(hostPrivacy.recording_default_off, true);
  assert.equal(hostPrivacy.live_recording_executed, false);

  sqlite.prepare("UPDATE family_spaces SET status='ACTIVE' WHERE id=?").run(hostFamily.family_id);
  const memberPrivacy = await setPrivacy(
    'family-tv-privacy-set-member-0001',
    room.room_id,
    memberActor,
    false
  );
  assert.equal(memberPrivacy.captions_enabled, false);
  const memberState = privacyState();
  assert.equal(memberState.commands, initialState.commands + 2);
  assert.equal(memberState.settings.captions_enabled, 0);
  sqlite.prepare(
    `UPDATE family_memberships SET status='REVOKED'
     WHERE family_id=? AND account_subject=?`
  ).run(hostFamily.family_id, memberActor.subject);
  assert.deepEqual(await captureError(() => setPrivacy(
    'family-tv-privacy-set-revoked-member-0001',
    room.room_id,
    memberActor
  )), missingWire);
  assert.deepEqual(privacyState(), memberState);

  sqlite.prepare("UPDATE family_tv_rooms SET status='CLOSED' WHERE id=?").run(room.room_id);
  const closedState = privacyState();
  assert.deepEqual(await captureError(() => setPrivacy(
    'family-tv-privacy-set-foreign-closed-0001',
    room.room_id,
    foreignActor
  )), missingWire);
  assert.deepEqual(privacyState(), closedState);
  await assert.rejects(
    () => setPrivacy('family-tv-privacy-set-owner-closed-0001', room.room_id, owner),
    /Room is closed/
  );
});

test('TV room caption publication authorizes before room state and caption writes', async (t) => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const hostActor = {subject: 'caption-publish-host-0001', ownerSubject: owner.subject};
  const memberActor = {subject: 'caption-publish-member-0001', ownerSubject: owner.subject};
  const foreignActor = {subject: 'caption-publish-foreign-0001', ownerSubject: owner.subject};
  const hostFamily = await createFamilySpace(DB, {
    requestId: 'family-tv-caption-publish-family-0001',
    creatorSubject: hostActor.subject,
    displayName: 'Caption publishing host family'
  }, owner);
  sqlite.prepare(
    `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
     VALUES(?,?,?,'MEMBER','ACTIVE',?)`
  ).run(
    'family-tv-caption-publish-member-id-0001',
    hostFamily.family_id,
    memberActor.subject,
    '3'.repeat(64)
  );
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-caption-publish-room-0001',
    familySpaceId: hostFamily.family_id,
    title: 'Private caption room'
  }, hostActor);
  const captureError = async (action) => {
    let caught;
    try {
      await action();
    } catch (error) {
      caught = error;
    }
    assert.ok(caught);
    const response = routeError(caught);
    return {
      status: response.status,
      headers: [...response.headers.entries()],
      body: await response.text()
    };
  };
  const publish = (requestId, roomId, actor, languageCode = 'en') => publishFamilyTvRoomCaption(DB, {
    requestId,
    roomId,
    languageCode,
    label: `${languageCode.toUpperCase()} captions`,
    trackRef: `sandbox://captions/${languageCode}-private.vtt`
  }, actor);
  const captionState = () => ({
    commands: sqlite.prepare('SELECT COUNT(*) AS count FROM family_tv_privacy_commands').get().count,
    roomStatus: sqlite.prepare('SELECT status FROM family_tv_rooms WHERE id=?').get(room.room_id).status,
    captions: sqlite.prepare(
      `SELECT language_code,label,track_ref,status,content_hash
       FROM family_tv_room_caption_tracks WHERE room_id=? ORDER BY language_code`
    ).all(room.room_id)
  });

  const missingWire = await captureError(() => publish(
    'family-tv-caption-publish-missing-0001',
    'fttvroom-missing-caption-publish-0001',
    foreignActor
  ));
  assert.equal(missingWire.status, 404);
  assert.equal(missingWire.body, '{"error":"TV room not found"}');
  const initialState = captionState();
  assert.equal(initialState.captions.length, 0);
  assert.deepEqual(await captureError(() => publish(
    'family-tv-caption-publish-foreign-0001',
    room.room_id,
    foreignActor
  )), missingWire);
  assert.deepEqual(captionState(), initialState);

  sqlite.prepare("UPDATE family_spaces SET status='SUSPENDED' WHERE id=?").run(hostFamily.family_id);
  assert.deepEqual(await captureError(() => publish(
    'family-tv-caption-publish-suspended-member-0001',
    room.room_id,
    memberActor
  )), missingWire);
  assert.deepEqual(captionState(), initialState);
  sqlite.exec(`CREATE TRIGGER family_tv_caption_publish_test_failure
    BEFORE INSERT ON family_tv_privacy_commands
    WHEN NEW.action='PUBLISH_CAPTION'
    BEGIN SELECT RAISE(ABORT,'TEST_CAPTION_COMMAND_FAILURE'); END`);
  await assert.rejects(
    () => publish('family-tv-caption-publish-host-0001', room.room_id, hostActor),
    /TEST_CAPTION_COMMAND_FAILURE/
  );
  assert.deepEqual(captionState(), initialState);
  sqlite.exec('DROP TRIGGER family_tv_caption_publish_test_failure');
  const hostCaption = await publish(
    'family-tv-caption-publish-host-0001',
    room.room_id,
    hostActor
  );
  assert.equal(hostCaption.status, 'PUBLISHED');
  assert.equal(hostCaption.language_code, 'en');

  sqlite.prepare("UPDATE family_spaces SET status='ACTIVE' WHERE id=?").run(hostFamily.family_id);
  const memberCaption = await publish(
    'family-tv-caption-publish-member-0001',
    room.room_id,
    memberActor,
    'fr'
  );
  assert.equal(memberCaption.status, 'PUBLISHED');
  assert.equal(memberCaption.language_code, 'fr');
  const memberState = captionState();
  assert.equal(memberState.commands, initialState.commands + 2);
  assert.deepEqual(memberState.captions.map((caption) => caption.language_code), ['en', 'fr']);
  sqlite.prepare(
    `UPDATE family_memberships SET status='REVOKED'
     WHERE family_id=? AND account_subject=?`
  ).run(hostFamily.family_id, memberActor.subject);
  assert.deepEqual(await captureError(() => publish(
    'family-tv-caption-publish-revoked-member-0001',
    room.room_id,
    memberActor,
    'de'
  )), missingWire);
  assert.deepEqual(captionState(), memberState);

  sqlite.prepare("UPDATE family_tv_rooms SET status='CLOSED' WHERE id=?").run(room.room_id);
  const closedState = captionState();
  assert.deepEqual(await captureError(() => publish(
    'family-tv-caption-publish-foreign-closed-0001',
    room.room_id,
    foreignActor,
    'de'
  )), missingWire);
  assert.deepEqual(captionState(), closedState);
  await assert.rejects(
    () => publish('family-tv-caption-publish-owner-closed-0001', room.room_id, owner, 'de'),
    /Room is closed/
  );
  assert.deepEqual(captionState(), closedState);
});

test('TV recording preview authorizes before room state, live flags, and preview writes', async (t) => {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const hostActor = {subject: 'record-preview-host-0001', ownerSubject: owner.subject};
  const memberActor = {subject: 'record-preview-member-0001', ownerSubject: owner.subject};
  const foreignActor = {subject: 'record-preview-foreign-0001', ownerSubject: owner.subject};
  const hostFamily = await createFamilySpace(DB, {
    requestId: 'family-tv-record-preview-family-0001',
    creatorSubject: hostActor.subject,
    displayName: 'Recording preview host family'
  }, owner);
  sqlite.prepare(
    `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
     VALUES(?,?,?,'MEMBER','ACTIVE',?)`
  ).run(
    'family-tv-record-preview-member-id-0001',
    hostFamily.family_id,
    memberActor.subject,
    '4'.repeat(64)
  );
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-record-preview-room-0001',
    familySpaceId: hostFamily.family_id,
    title: 'Private preview room'
  }, hostActor);
  await setFamilyTvRoomPrivacy(DB, {
    requestId: 'family-tv-record-preview-privacy-0001',
    roomId: room.room_id,
    captionsEnabled: true,
    recordingConsentRequired: true
  }, hostActor);
  const captureError = async (action) => {
    let caught;
    try {
      await action();
    } catch (error) {
      caught = error;
    }
    assert.ok(caught);
    const response = routeError(caught);
    return {
      status: response.status,
      headers: [...response.headers.entries()],
      body: await response.text()
    };
  };
  const preview = (requestId, roomId, actor, executeLiveRecording = false) => (
    previewFamilyTvRoomRecording(DB, {requestId, roomId, executeLiveRecording}, actor)
  );
  const previewState = () => ({
    commands: sqlite.prepare('SELECT COUNT(*) AS count FROM family_tv_privacy_commands').get().count,
    roomStatus: sqlite.prepare('SELECT status FROM family_tv_rooms WHERE id=?').get(room.room_id).status,
    previews: sqlite.prepare(
      `SELECT requested_by_subject,status,live_recording_executed,content_hash
       FROM family_tv_room_recording_previews WHERE room_id=? ORDER BY created_at,id`
    ).all(room.room_id)
  });

  const missingWire = await captureError(() => preview(
    'family-tv-record-preview-missing-0001',
    'fttvroom-missing-record-preview-0001',
    foreignActor
  ));
  assert.equal(missingWire.status, 404);
  assert.equal(missingWire.body, '{"error":"TV room not found"}');
  const initialState = previewState();
  assert.equal(initialState.previews.length, 0);
  assert.deepEqual(await captureError(() => preview(
    'family-tv-record-preview-foreign-0001',
    room.room_id,
    foreignActor
  )), missingWire);
  assert.deepEqual(await captureError(() => preview(
    'family-tv-record-preview-foreign-live-0001',
    room.room_id,
    foreignActor,
    true
  )), missingWire);
  assert.deepEqual(previewState(), initialState);

  sqlite.prepare("UPDATE family_spaces SET status='SUSPENDED' WHERE id=?").run(hostFamily.family_id);
  assert.deepEqual(await captureError(() => preview(
    'family-tv-record-preview-suspended-member-0001',
    room.room_id,
    memberActor
  )), missingWire);
  assert.deepEqual(previewState(), initialState);
  sqlite.exec(`CREATE TRIGGER family_tv_record_preview_test_failure
    BEFORE INSERT ON family_tv_privacy_commands
    WHEN NEW.action='RECORDING_PREVIEW'
    BEGIN SELECT RAISE(ABORT,'TEST_PREVIEW_COMMAND_FAILURE'); END`);
  await assert.rejects(
    () => preview('family-tv-record-preview-host-0001', room.room_id, hostActor),
    /TEST_PREVIEW_COMMAND_FAILURE/
  );
  assert.deepEqual(previewState(), initialState);
  sqlite.exec('DROP TRIGGER family_tv_record_preview_test_failure');
  const hostPreview = await preview(
    'family-tv-record-preview-host-0001',
    room.room_id,
    hostActor
  );
  assert.equal(hostPreview.status, 'PREVIEW_ONLY');
  assert.equal(hostPreview.live_recording_executed, false);

  sqlite.prepare("UPDATE family_spaces SET status='ACTIVE' WHERE id=?").run(hostFamily.family_id);
  const memberPreview = await preview(
    'family-tv-record-preview-member-0001',
    room.room_id,
    memberActor
  );
  assert.equal(memberPreview.status, 'PREVIEW_ONLY');
  const memberState = previewState();
  assert.equal(memberState.commands, initialState.commands + 2);
  assert.deepEqual(
    memberState.previews.map((row) => row.requested_by_subject),
    [hostActor.subject, memberActor.subject]
  );
  assert.equal(memberState.previews.every((row) => row.live_recording_executed === 0), true);
  sqlite.prepare(
    `UPDATE family_memberships SET status='REVOKED'
     WHERE family_id=? AND account_subject=?`
  ).run(hostFamily.family_id, memberActor.subject);
  assert.deepEqual(await captureError(() => preview(
    'family-tv-record-preview-revoked-member-0001',
    room.room_id,
    memberActor
  )), missingWire);
  assert.deepEqual(previewState(), memberState);

  sqlite.prepare("UPDATE family_tv_rooms SET status='CLOSED' WHERE id=?").run(room.room_id);
  const closedState = previewState();
  assert.deepEqual(await captureError(() => preview(
    'family-tv-record-preview-foreign-closed-0001',
    room.room_id,
    foreignActor
  )), missingWire);
  assert.deepEqual(previewState(), closedState);
  await assert.rejects(
    () => preview('family-tv-record-preview-owner-closed-0001', room.room_id, owner),
    /Room is closed/
  );
  assert.deepEqual(previewState(), closedState);
});
