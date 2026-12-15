import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  addArtisanPortfolioItem,
  getArtisanBenefitsResource,
  getArtisanSupportGrant,
  getArtisanSupportMessage,
  grantArtisanSupportAccess,
  listArtisanBenefitsResources,
  listArtisanSupportGrants,
  listArtisanSupportMessages,
  offerArtisanRecognition,
  publishArtisanBenefitsResource,
  sendArtisanSupportMessage,
  setArtisanPortfolioConsent,
  setArtisanRecognitionConsent
} from '../src/artisan-support-surface-service.js';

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

test('artisan benefits, messages, portfolio, and recognition stay non-punitive and non-certain', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-support-0001',
    displayName: 'Riley',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, owner);

  await assert.rejects(() => publishArtisanBenefitsResource(DB, {
    requestId: 'artisan-ben-bad-0001',
    title: 'Bad claim',
    jurisdictionLabel: 'US-Federal',
    sourceLabel: 'SSA overview',
    sourceDateUtc: '2026-01-15',
    summary: 'Would claim certainty.',
    counselorReferralLabel: 'Qualified benefits counselor referral',
    certaintyClaim: true
  }, owner), /certainty/);

  const maker = {subject: person.account_subject || 'maker-subject-0001', ownerSubject: 'not-owner'};
  const other = {subject: 'other-subject-0001', ownerSubject: 'not-owner'};

  const vacantBenefits = await listArtisanBenefitsResources(DB, owner);
  assert.equal(vacantBenefits.state, 'empty');

  const benefits = await publishArtisanBenefitsResource(DB, {
    requestId: 'artisan-ben-0001',
    title: 'Employment and SSI overview',
    jurisdictionLabel: 'US-Federal',
    sourceLabel: 'SSA Ticket to Work overview',
    sourceDateUtc: '2026-01-15',
    summary: 'General dated information only. Not individualized eligibility advice.',
    counselorReferralLabel: 'Ask a qualified benefits counselor'
  }, owner);
  assert.equal(benefits.certainty_claim, false);

  const listedBenefits = await listArtisanBenefitsResources(DB, owner);
  assert.equal(listedBenefits.state, 'ready');
  assert.equal(listedBenefits.items.length, 1);
  const openedBenefit = await getArtisanBenefitsResource(DB, benefits.resource_id, owner);
  assert.equal(openedBenefit.title, 'Employment and SSI overview');
  await assert.rejects(() => listArtisanBenefitsResources(DB, owner, {
    storefrontKey: 'HEBREW_JEWISH'
  }), (error) => error.status === 403);

  const grant = await grantArtisanSupportAccess(DB, {
    requestId: 'artisan-sgr-0001',
    participantId: person.participant_id,
    supportSubject: 'coach-subject-0001'
  }, owner);
  const message = await sendArtisanSupportMessage(DB, {
    requestId: 'artisan-smsg-0001',
    grantId: grant.grant_id,
    bodySummary: 'Checking in about tomorrow schedule accommodation.'
  }, owner);
  assert.equal(message.notification_status, 'QUEUED');

  const listedGrants = await listArtisanSupportGrants(DB, person.participant_id, owner);
  assert.equal(listedGrants.state, 'ready');
  assert.equal(listedGrants.items[0].grant_id, grant.grant_id);
  const openedGrant = await getArtisanSupportGrant(DB, grant.grant_id, owner);
  assert.equal(openedGrant.status, 'ACTIVE');
  await assert.rejects(
    () => listArtisanSupportGrants(DB, person.participant_id, other),
    (error) => error.status === 403
  );
  const listedMessages = await listArtisanSupportMessages(DB, person.participant_id, owner);
  assert.equal(listedMessages.state, 'ready');
  const openedMessage = await getArtisanSupportMessage(DB, message.message_id, owner);
  assert.equal(openedMessage.notification_status, 'QUEUED');
  await assert.rejects(
    () => getArtisanSupportMessage(DB, message.message_id, other),
    (error) => error.status === 403
  );
  await assert.rejects(() => getArtisanBenefitsResource(DB, 'artisan-ben-missing-00000001', owner), (error) => error.status === 404);

  const item = await addArtisanPortfolioItem(DB, {
    requestId: 'artisan-pfo-0001',
    participantId: person.participant_id,
    title: 'Completed panel',
    objectKey: 'private/artisan/portfolio/panel-001'
  }, owner);
  assert.equal(item.visibility, 'PRIVATE');

  const consent = await setArtisanPortfolioConsent(DB, {
    requestId: 'artisan-pfo-consent-0001',
    itemId: item.item_id,
    publicConsent: true,
    storefrontTarget: 'CATHOLIC_CHRISTIAN'
  }, owner);
  assert.equal(consent.public_consent, true);
  assert.equal(consent.storefront_target, 'CATHOLIC_CHRISTIAN');

  await assert.rejects(() => offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-bad-0001',
    participantId: person.participant_id,
    title: 'Top painter',
    bodySummary: 'Ranked first',
    comparisonRank: 1
  }, owner), /ranking/);

  const recognition = await offerArtisanRecognition(DB, {
    requestId: 'artisan-rec-0001',
    participantId: person.participant_id,
    title: 'Steady progress certificate',
    bodySummary: 'Recognizes consistent practice with support.'
  }, owner);
  const declined = await setArtisanRecognitionConsent(DB, {
    requestId: 'artisan-rec-consent-0001',
    recognitionId: recognition.recognition_id,
    publicShareConsent: false
  }, owner);
  assert.equal(declined.status, 'DECLINED_PUBLIC');
});
