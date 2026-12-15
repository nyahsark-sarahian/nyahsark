import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  assignArtisanIndependentCatalog,
  createArtisanIndependentArrangement,
  listArtisanIndependentArrangements
} from '../src/artisan-independent-selling-service.js';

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

test('T-IDD-20 independent selling stays separate from employment and refuses live pay', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const participant = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-ind-person-0001',
    displayName: 'Independent maker',
    communicationPreference: 'email',
    accountSubject: 'maker-subject-0001'
  }, owner);

  await assert.rejects(() => createArtisanIndependentArrangement(DB, {
    requestId: 'artisan-ind-emp',
    participantId: participant.participant_id,
    classification: 'EMPLOYMENT',
    label: 'Would mix employment'
  }, owner), (error) => error.status === 400);

  const created = await createArtisanIndependentArrangement(DB, {
    requestId: 'artisan-ind-create-0001',
    participantId: participant.participant_id,
    label: 'Sandbox consignment of a Catholic print'
  }, owner);
  assert.equal(created.classification, 'INDEPENDENT');
  assert.equal(created.storefront_key, 'UNASSIGNED');
  assert.equal(created.catalog_assigned, false);
  assert.equal(created.live_payment_executed, false);
  assert.equal(created.employment_mixed, false);

  const replay = await createArtisanIndependentArrangement(DB, {
    requestId: 'artisan-ind-create-0001',
    participantId: participant.participant_id,
    label: 'Sandbox consignment of a Catholic print'
  }, owner);
  assert.equal(replay.idempotent, true);

  await assert.rejects(() => assignArtisanIndependentCatalog(DB, {
    requestId: 'artisan-ind-hebrew',
    arrangementId: created.arrangement_id,
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => assignArtisanIndependentCatalog(DB, {
    requestId: 'artisan-ind-pay',
    arrangementId: created.arrangement_id,
    livePaymentExecuted: true
  }, owner), (error) => error.status === 400);

  const assigned = await assignArtisanIndependentCatalog(DB, {
    requestId: 'artisan-ind-assign-0001',
    arrangementId: created.arrangement_id,
    classification: 'INDEPENDENT',
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, owner);
  assert.equal(assigned.classification, 'INDEPENDENT');
  assert.equal(assigned.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(assigned.catalog_assigned, true);
  assert.equal(assigned.classification_changed, false);
  assert.equal(assigned.live_payment_executed, false);

  const listed = await listArtisanIndependentArrangements(DB, participant.participant_id, owner);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].classification, 'INDEPENDENT');
  assert.equal(listed.employment_mixed, false);
});
