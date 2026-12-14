import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {createFamilyTvRoom, getFamilyTvRoomSnapshot} from '../src/familyties-tv-room-service.js';
import {
  issueFamilyTvMediaGrant,
  revokeFamilyTvMediaGrant,
  setFamilyTvMediaAudioRoute
} from '../src/familyties-tv-media-service.js';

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

test('TV media grants are room-scoped, synthetic, and revocable without live SFU', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const host = await createFamilySpace(DB, {
    requestId: 'family-space-tv-media-0001',
    displayName: 'Media Host Family'
  }, owner);
  const room = await createFamilyTvRoom(DB, {
    requestId: 'family-tv-room-media-0001',
    familySpaceId: host.family_id,
    title: 'Media test room'
  }, owner);
  const snapshot = await getFamilyTvRoomSnapshot(DB, room.room_id);
  const membershipId = snapshot.memberships[0].membership_id;

  await assert.rejects(() => issueFamilyTvMediaGrant(DB, {
    requestId: 'family-tv-media-cross-0001',
    roomId: room.room_id,
    membershipId,
    endpointRole: 'PHONE_PUBLISHER',
    sourceRoomId: 'fttvroom-otherroom00000000000000000001'
  }, owner), (error) => error.status === 403);

  const phone = await issueFamilyTvMediaGrant(DB, {
    requestId: 'family-tv-media-phone-0001',
    roomId: room.room_id,
    membershipId,
    endpointRole: 'PHONE_PUBLISHER'
  }, owner);
  assert.equal(phone.endpoint_role, 'PHONE_PUBLISHER');
  assert.equal(phone.live_sfu_bound, false);
  assert.equal(phone.token_issued, false);
  assert.equal(phone.token_material, null);

  const tv = await issueFamilyTvMediaGrant(DB, {
    requestId: 'family-tv-media-tv-0001',
    roomId: room.room_id,
    membershipId,
    endpointRole: 'TV_RECEIVER'
  }, owner);
  assert.equal(tv.endpoint_role, 'TV_RECEIVER');
  assert.equal(tv.audio_route, 'TV_OUTPUT');

  await assert.rejects(() => issueFamilyTvMediaGrant(DB, {
    requestId: 'family-tv-media-dup-0001',
    roomId: room.room_id,
    membershipId,
    endpointRole: 'TV_RECEIVER'
  }, owner), (error) => error.status === 409);

  const routed = await setFamilyTvMediaAudioRoute(DB, {
    requestId: 'family-tv-media-audio-0001',
    grantId: tv.grant_id,
    audioRoute: 'AUDIO_ONLY'
  }, owner);
  assert.equal(routed.audio_route, 'AUDIO_ONLY');

  const revoked = await revokeFamilyTvMediaGrant(DB, {
    requestId: 'family-tv-media-revoke-0001',
    grantId: phone.grant_id
  }, owner);
  assert.equal(revoked.status, 'REVOKED');
  assert.equal(revoked.publisher_stopped, true);
});
