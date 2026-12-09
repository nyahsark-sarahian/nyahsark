import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  createFamilyCalendarEvent,
  createFamilyEventRsvp,
  listFamilyCalendarEvents
} from '../src/family-calendar-service.js';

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

test('family calendar events stay membership-gated and never infer faith', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-cal-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Calendar Family'
  }, owner);
  const event = await createFamilyCalendarEvent(DB, {
    requestId: 'family-cal-event-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    title: 'Sunday dinner',
    startsAt: 1_700_100_000,
    timezone: 'America/New_York'
  }, owner);
  assert.equal(event.visibility, 'FAMILY_ONLY');
  assert.equal(event.faith_inferred, false);
  const rsvp = await createFamilyEventRsvp(DB, {
    requestId: 'family-cal-rsvp-0001',
    familyId: family.family_id,
    eventId: event.event_id,
    accountSubject: 'family-admin-0001',
    response: 'YES'
  }, owner);
  assert.equal(rsvp.response, 'YES');
  const listed = await listFamilyCalendarEvents(DB, family.family_id, {
    subject: 'family-admin-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(listed.items.length, 1);
  const replay = await createFamilyCalendarEvent(DB, {
    requestId: 'family-cal-event-0001',
    familyId: family.family_id,
    actorSubject: 'family-admin-0001',
    title: 'Sunday dinner',
    startsAt: 1_700_100_000,
    timezone: 'America/New_York'
  }, owner);
  assert.equal(replay.idempotent, true);
});
