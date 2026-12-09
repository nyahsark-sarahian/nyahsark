import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createEvangelResearchPacket,
  openEvangelResearchQuestion,
  publishEvangelFormationResource,
  publishEvangelResearchPacket,
  registerEvangelPastoralContact,
  submitEvangelAssistanceReferral
} from '../src/catholic-evangelization-assistant-service.js';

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

test('evangelization keeps unranked resources, cited research, and consented nonpurchase referrals', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const seeker = {subject: 'seeker-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => publishEvangelFormationResource(DB, {
    requestId: 'eva-res-bad',
    publicSlug: 'seeker-guide',
    title: 'Seeker guide',
    audienceLabel: 'Seekers',
    languageLabel: 'English',
    accessibilityLabel: 'Large print available',
    sourceLabel: 'Diocese catechesis office',
    datedLabel: '2026-01',
    rankingInferred: true
  }, owner), /Inferred ranking/);

  const resource = await publishEvangelFormationResource(DB, {
    requestId: 'eva-res-0001',
    publicSlug: 'seeker-guide',
    title: 'Seeker guide',
    audienceLabel: 'Seekers',
    languageLabel: 'English',
    accessibilityLabel: 'Large print available',
    sourceLabel: 'Diocese catechesis office',
    datedLabel: '2026-01'
  }, owner);
  assert.equal(resource.ranking_inferred, false);
  assert.equal(resource.status, 'APPROVED');

  const question = await openEvangelResearchQuestion(DB, {
    requestId: 'eva-qst-0001',
    publicSlug: 'why-suffering',
    questionText: 'How do Catholics speak about suffering?'
  }, seeker);

  await assert.rejects(() => createEvangelResearchPacket(DB, {
    requestId: 'eva-pkt-bad',
    questionId: question.question_id,
    citedSourceLabel: 'Catechism 1500-1510',
    competingQualification: 'Pastoral nuance required',
    contextualQualification: 'Not a medical answer',
    fabricatedAnswer: true
  }, owner), /Fabricated answers/);

  const packet = await createEvangelResearchPacket(DB, {
    requestId: 'eva-pkt-0001',
    questionId: question.question_id,
    citedSourceLabel: 'Catechism 1500-1510',
    competingQualification: 'Pastoral nuance required',
    contextualQualification: 'Not a medical answer'
  }, owner);
  assert.equal(packet.fabricated_answer, false);
  assert.equal(packet.status, 'READY_FOR_REVIEW');

  await assert.rejects(() => publishEvangelResearchPacket(DB, {
    requestId: 'eva-pub-bad',
    packetId: packet.packet_id,
    humanReviewed: false
  }, owner), /human review/);

  const published = await publishEvangelResearchPacket(DB, {
    requestId: 'eva-pub-0001',
    packetId: packet.packet_id,
    humanReviewed: true
  }, owner);
  assert.equal(published.status, 'PUBLISHED');
  assert.equal(published.human_reviewed, true);

  const contact = await registerEvangelPastoralContact(DB, {
    requestId: 'eva-ctc-0001',
    publicSlug: 'parish-office',
    displayName: 'Parish pastoral office',
    contactChannel: 'office@example.invalid',
    verified: true,
    nonemergencyWarning: 'Not for emergencies. Call local emergency services when needed.'
  }, owner);
  assert.equal(contact.verified, true);

  await assert.rejects(() => submitEvangelAssistanceReferral(DB, {
    requestId: 'eva-ref-bad',
    contactId: contact.contact_id,
    consentedSummary: 'Please help me find RCIA contact',
    consentGiven: true,
    givingOrPurchaseInvolved: true
  }, seeker), /Giving and purchases/);

  const referral = await submitEvangelAssistanceReferral(DB, {
    requestId: 'eva-ref-0001',
    contactId: contact.contact_id,
    consentedSummary: 'Please help me find RCIA contact',
    consentGiven: true
  }, seeker);
  assert.equal(referral.status, 'QUEUED');
  assert.equal(referral.giving_or_purchase_involved, false);
  assert.equal(referral.nonemergency, true);
});
