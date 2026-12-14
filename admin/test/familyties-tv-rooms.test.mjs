import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  admitFamilyTvRoomHousehold,
  closeFamilyTvRoom,
  createFamilyTvRoom,
  getFamilyTvRoomSnapshot,
  inviteFamilyTvRoomHousehold,
  lockFamilyTvRoom,
  removeFamilyTvRoomHousehold,
  requestFamilyTvRoomJoin
} from '../src/familyties-tv-room-service.js';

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

test('TV rooms invite/admit with 16-household cap, lock, remove media revoke, and no live SFU', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const host = await createFamilySpace(DB, {
    requestId: 'family-space-tv-room-host-0001',
    displayName: 'Host Family'
  }, owner);
  const guests = [];
  for (let i = 0; i < 16; i += 1) {
    guests.push(await createFamilySpace(DB, {
      requestId: `family-space-tv-room-guest-${String(i + 1).padStart(4, '0')}`,
      displayName: `Guest Family ${i + 1}`
    }, owner));
  }

  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-room-create-0001',
    familySpaceId: host.family_id,
    title: 'Sunday reunion'
  }, owner);
  assert.equal(room.status, 'OPEN');
  assert.equal(room.max_households, 16);
  assert.equal(room.admitted_count, 1);
  assert.equal(room.live_sfu_bound, false);
  assert.equal(room.public_discovery, false);

  await assert.rejects(() => requestFamilyTvRoomJoin(DB, {
    requestId: 'family-tv-room-join-denied-0001',
    roomId: room.room_id,
    householdFamilyId: guests[0].family_id
  }, owner), (error) => error.status === 403);

  for (let i = 0; i < 15; i += 1) {
    await inviteFamilyTvRoomHousehold(DB, {
      requestId: `family-tv-room-invite-${String(i + 1).padStart(4, '0')}`,
      roomId: room.room_id,
      householdFamilyId: guests[i].family_id
    }, owner);
    await requestFamilyTvRoomJoin(DB, {
      requestId: `family-tv-room-join-${String(i + 1).padStart(4, '0')}`,
      roomId: room.room_id,
      householdFamilyId: guests[i].family_id
    }, owner);
    const admitted = await admitFamilyTvRoomHousehold(DB, {
      requestId: `family-tv-room-admit-${String(i + 1).padStart(4, '0')}`,
      roomId: room.room_id,
      householdFamilyId: guests[i].family_id
    }, owner);
    assert.equal(admitted.status, 'ADMITTED');
    assert.equal(admitted.media_token_issued, false);
  }

  const full = await getFamilyTvRoomSnapshot(DB, room.room_id);
  assert.equal(full.admitted_count, 16);
  assert.equal(full.live_sfu_bound, false);

  await inviteFamilyTvRoomHousehold(DB, {
    requestId: 'family-tv-room-invite-over-0001',
    roomId: room.room_id,
    householdFamilyId: guests[15].family_id
  }, owner);
  await requestFamilyTvRoomJoin(DB, {
    requestId: 'family-tv-room-join-over-0001',
    roomId: room.room_id,
    householdFamilyId: guests[15].family_id
  }, owner);
  await assert.rejects(() => admitFamilyTvRoomHousehold(DB, {
    requestId: 'family-tv-room-admit-over-0001',
    roomId: room.room_id,
    householdFamilyId: guests[15].family_id
  }, owner), (error) => error.status === 409);

  const removed = await removeFamilyTvRoomHousehold(DB, {
    requestId: 'family-tv-room-remove-0001',
    roomId: room.room_id,
    householdFamilyId: guests[0].family_id
  }, owner);
  assert.equal(removed.status, 'REMOVED');
  assert.equal(removed.media_revoked, true);

  const locked = await lockFamilyTvRoom(DB, {
    requestId: 'family-tv-room-lock-0001',
    roomId: room.room_id
  }, owner);
  assert.equal(locked.status, 'LOCKED');

  const closed = await closeFamilyTvRoom(DB, {
    requestId: 'family-tv-room-close-0001',
    roomId: room.room_id
  }, owner);
  assert.equal(closed.status, 'CLOSED');
  assert.equal(closed.media_revoked, true);
});
