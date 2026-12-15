import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  addArtisanPortfolioItem,
  getArtisanPortfolioItem,
  listArtisanPortfolioItems,
  setArtisanPortfolioConsent
} from '../src/artisan-support-surface-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
const maker = {subject: 'maker-subject-0001', ownerSubject: 'owner-subject-0001'};
const other = {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'};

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

test('T-IDD-19 portfolio maps existing rows, lets the participant consent, and refuses Hebrew/files', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const participant = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-pfo-person-0001',
    displayName: 'Portfolio maker',
    communicationPreference: 'email',
    accountSubject: maker.subject
  }, owner);

  const empty = await listArtisanPortfolioItems(DB, participant.participant_id, maker);
  assert.equal(empty.state, 'empty');
  assert.equal(empty.file_uploaded, false);
  assert.equal(empty.live_storage, false);

  await assert.rejects(() => addArtisanPortfolioItem(DB, {
    requestId: 'artisan-pfo-maker-add',
    participantId: participant.participant_id,
    title: 'Self added',
    objectKey: 'private/artisan/portfolio/self-001'
  }, maker), (error) => error.status === 403);

  await assert.rejects(() => addArtisanPortfolioItem(DB, {
    requestId: 'artisan-pfo-hebrew-0001',
    participantId: participant.participant_id,
    title: 'Hebrew goods',
    objectKey: 'private/artisan/portfolio/hebrew-001',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => addArtisanPortfolioItem(DB, {
    requestId: 'artisan-pfo-bytes-0001',
    participantId: participant.participant_id,
    title: 'File bytes',
    objectKey: 'private/artisan/portfolio/bytes-001',
    liveStorage: true
  }, owner), (error) => error.status === 400);

  const added = await addArtisanPortfolioItem(DB, {
    requestId: 'artisan-pfo-add-0001',
    participantId: participant.participant_id,
    title: 'Completed panel',
    objectKey: 'private/artisan/portfolio/panel-001'
  }, owner);
  assert.equal(added.visibility, 'PRIVATE');
  assert.equal(added.public_consent, false);
  assert.equal(added.file_uploaded, false);
  assert.equal(added.live_storage, false);

  const listed = await listArtisanPortfolioItems(DB, participant.participant_id, maker);
  assert.equal(listed.state, 'ready');
  assert.equal(listed.items[0].item_id, added.item_id);
  assert.equal('object_key' in listed.items[0], false);

  await assert.rejects(
    () => listArtisanPortfolioItems(DB, participant.participant_id, other),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getArtisanPortfolioItem(DB, added.item_id, other),
    (error) => error.status === 403
  );

  const detail = await getArtisanPortfolioItem(DB, added.item_id, maker);
  assert.equal(detail.title, 'Completed panel');
  assert.equal(detail.file_uploaded, false);

  await assert.rejects(() => setArtisanPortfolioConsent(DB, {
    requestId: 'artisan-pfo-other-0001',
    itemId: added.item_id,
    publicConsent: true,
    storefrontTarget: 'CATHOLIC_CHRISTIAN'
  }, other), (error) => error.status === 403);

  await assert.rejects(() => setArtisanPortfolioConsent(DB, {
    requestId: 'artisan-pfo-hebr-c-0001',
    itemId: added.item_id,
    publicConsent: true,
    storefrontTarget: 'HEBREW_JEWISH'
  }, maker), (error) => error.status === 403);

  const consented = await setArtisanPortfolioConsent(DB, {
    requestId: 'artisan-pfo-consent-0001',
    itemId: added.item_id,
    publicConsent: true,
    storefrontTarget: 'CATHOLIC_CHRISTIAN'
  }, maker);
  assert.equal(consented.public_consent, true);
  assert.equal(consented.storefront_target, 'CATHOLIC_CHRISTIAN');
  assert.equal(consented.visibility, 'CONSENT_REQUIRED');
  assert.equal(consented.live_storage, false);

  const replay = await setArtisanPortfolioConsent(DB, {
    requestId: 'artisan-pfo-consent-0001',
    itemId: added.item_id,
    publicConsent: true,
    storefrontTarget: 'CATHOLIC_CHRISTIAN'
  }, maker);
  assert.equal(replay.idempotent, true);
});
