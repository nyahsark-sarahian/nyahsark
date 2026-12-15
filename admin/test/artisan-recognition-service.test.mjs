import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  getArtisanRecognition,
  listArtisanRecognitions,
  offerArtisanRecognition,
  setArtisanRecognitionConsent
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

test('T-IDD-21 recognition maps existing rows, lets the participant consent, and refuses ranking/email/Hebrew', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const participant = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-rec-person-0001',
    displayName: 'Recognized maker',
    communicationPreference: 'email',
    accountSubject: maker.subject
  }, owner);

  const empty = await listArtisanRecognitions(DB, participant.participant_id, maker);
  assert.equal(empty.state, 'empty');
  assert.equal(empty.punitive_comparison, false);
  assert.equal(empty.live_email_sent, false);

  await assert.rejects(() => offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-rank-0001',
    participantId: participant.participant_id,
    title: 'Top ranked',
    bodySummary: 'Would rank first',
    comparisonRank: 1
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-hebrew-0001',
    participantId: participant.participant_id,
    title: 'Hebrew goods',
    bodySummary: 'Would invent Hebrew goods',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-email-0001',
    participantId: participant.participant_id,
    title: 'Emailed certificate',
    bodySummary: 'Would send live email',
    liveEmailSent: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-maker-offer',
    participantId: participant.participant_id,
    title: 'Self offered',
    bodySummary: 'Maker cannot offer recognition'
  }, maker), (error) => error.status === 403);

  const offered = await offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-offer-0001',
    participantId: participant.participant_id,
    title: 'Steady progress certificate',
    bodySummary: 'Recognizes consistent practice with support.'
  }, owner);
  assert.equal(offered.status, 'OFFERED');
  assert.equal(offered.public_share_consent, false);
  assert.equal(offered.punitive_comparison, false);
  assert.equal(offered.live_email_sent, false);

  const listed = await listArtisanRecognitions(DB, participant.participant_id, maker);
  assert.equal(listed.state, 'ready');
  assert.equal(listed.items[0].recognition_id, offered.recognition_id);
  assert.equal(listed.items[0].title, 'Steady progress certificate');

  await assert.rejects(
    () => listArtisanRecognitions(DB, participant.participant_id, other),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getArtisanRecognition(DB, offered.recognition_id, other),
    (error) => error.status === 403
  );

  const detail = await getArtisanRecognition(DB, offered.recognition_id, maker);
  assert.equal(detail.status, 'OFFERED');
  assert.equal(detail.punitive_comparison, false);

  await assert.rejects(() => setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-other-0001',
    recognitionId: offered.recognition_id,
    publicShareConsent: true
  }, other), (error) => error.status === 403);

  await assert.rejects(() => setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-hebr-c-0001',
    recognitionId: offered.recognition_id,
    publicShareConsent: false,
    storefrontKey: 'HEBREW_JEWISH'
  }, maker), (error) => error.status === 403);

  await assert.rejects(() => setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-mail-c-0001',
    recognitionId: offered.recognition_id,
    publicShareConsent: false,
    liveEmailSent: true
  }, maker), (error) => error.status === 400);

  const declined = await setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-consent-0001',
    recognitionId: offered.recognition_id,
    publicShareConsent: false
  }, maker);
  assert.equal(declined.status, 'DECLINED_PUBLIC');
  assert.equal(declined.public_share_consent, false);
  assert.equal(declined.live_email_sent, false);

  const replay = await setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-consent-0001',
    recognitionId: offered.recognition_id,
    publicShareConsent: false
  }, maker);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.status, 'DECLINED_PUBLIC');

  const accepted = await setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-consent-0002',
    recognitionId: offered.recognition_id,
    publicShareConsent: true
  }, owner);
  assert.equal(accepted.status, 'ACCEPTED');
  assert.equal(accepted.public_share_consent, true);
});
