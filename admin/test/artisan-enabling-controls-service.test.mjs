import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAgreement} from '../src/artisan-earnings-service.js';
import {
  approveArtisanAssignmentTemplate,
  getArtisanAssignmentTemplate,
  getArtisanPrivacyIncident,
  getArtisanSettlement,
  listArtisanAssignmentTemplates,
  listArtisanPrivacyIncidents,
  listArtisanSettlements,
  reconcileArtisanSettlement,
  reportArtisanPrivacyIncident,
  reserveArtisanMaterial
} from '../src/artisan-enabling-controls-service.js';
import {
  grantArtisanSupportAccess,
  revokeArtisanSupportAccess,
  sendArtisanSupportMessage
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

test('artisan enabling controls cover templates, materials, settlement, privacy, and grant revocation', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-enable-0001',
    displayName: 'Casey',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, owner);

  const template = await approveArtisanAssignmentTemplate(DB, {
    requestId: 'artisan-tpl-0001',
    title: 'Large-brush panel kit',
    contentClassification: 'NEUTRAL',
    stepsSummary: 'Numbered regions with symbol alternatives.',
    kitItemsSummary: 'Canvas, six labeled paints, large brush.',
    accommodationsSummary: 'One step per screen; no timed drills.'
  }, owner);
  assert.equal(template.status, 'APPROVED');
  await assert.rejects(() => approveArtisanAssignmentTemplate(DB, {
    requestId: 'artisan-tpl-jewish-0001',
    title: 'Hebrew goods kit',
    contentClassification: 'JEWISH',
    stepsSummary: 'Would invent Hebrew goods.',
    kitItemsSummary: 'Would invent Hebrew kits.',
    accommodationsSummary: 'Would invent Hebrew goods.'
  }, owner), (error) => error.status === 403);
  const listedTemplates = await listArtisanAssignmentTemplates(DB, owner);
  assert.equal(listedTemplates.state, 'ready');
  const openedTemplate = await getArtisanAssignmentTemplate(DB, template.template_id, owner);
  assert.equal(openedTemplate.title, 'Large-brush panel kit');

  const reservation = await reserveArtisanMaterial(DB, {
    requestId: 'artisan-mat-0001',
    templateId: template.template_id,
    skuLabel: 'PBN-KIT-LG-01',
    quantity: 1
  }, owner);
  assert.equal(reservation.status, 'RESERVED');

  const agreement = await createArtisanAgreement(DB, {
    requestId: 'artisan-agr-enable-0001',
    participantId: person.participant_id,
    agreementType: 'EMPLOYMENT',
    label: 'Supported employment rate',
    currency: 'USD',
    rateCents: 1500,
    effectiveFrom: 1_700_000_000
  }, owner);

  const settlement = await reconcileArtisanSettlement(DB, {
    requestId: 'artisan-set-0001',
    participantId: person.participant_id,
    agreementId: agreement.agreement_id,
    periodLabel: '2026-W01',
    grossCents: 15000,
    adjustmentCents: 0,
    exportDuplicateGuard: 'export-guard-2026-w01-casey'
  }, owner);
  assert.equal(settlement.status, 'RECONCILED');
  assert.equal(settlement.live_payment_executed, false);
  await assert.rejects(() => reconcileArtisanSettlement(DB, {
    requestId: 'artisan-set-pay-0001',
    participantId: person.participant_id,
    agreementId: agreement.agreement_id,
    periodLabel: '2026-W02',
    grossCents: 15000,
    adjustmentCents: 0,
    exportDuplicateGuard: 'export-guard-2026-w02-casey',
    live_payment_executed: true
  }, owner), (error) => error.status === 400);
  const listedSettlements = await listArtisanSettlements(DB, owner);
  assert.equal(listedSettlements.state, 'ready');
  assert.equal(listedSettlements.items[0].reconciliation_id, settlement.reconciliation_id);
  const openedSettlement = await getArtisanSettlement(DB, settlement.reconciliation_id, owner);
  assert.equal(openedSettlement.status, 'RECONCILED');
  assert.equal(openedSettlement.live_payment_executed, false);
  await assert.rejects(() => getArtisanSettlement(DB, settlement.reconciliation_id, {
    subject: 'other-subject-0001',
    ownerSubject: 'not-owner'
  }), (error) => error.status === 403);

  await assert.rejects(() => reconcileArtisanSettlement(DB, {
    requestId: 'artisan-set-dup-0001',
    participantId: person.participant_id,
    agreementId: agreement.agreement_id,
    periodLabel: '2026-W01',
    grossCents: 15000,
    adjustmentCents: 0,
    exportDuplicateGuard: 'export-guard-2026-w01-casey'
  }, owner), /duplicate/);

  const incident = await reportArtisanPrivacyIncident(DB, {
    requestId: 'artisan-prv-0001',
    participantId: person.participant_id,
    summary: 'Participant requested concern review for a support note export.'
  }, owner);
  assert.equal(incident.status, 'ROUTED');
  assert.equal(incident.human_appeal_available, true);
  const listedIncidents = await listArtisanPrivacyIncidents(DB, owner);
  assert.equal(listedIncidents.state, 'ready');
  const openedIncident = await getArtisanPrivacyIncident(DB, incident.incident_id, owner);
  assert.equal(openedIncident.status, 'ROUTED');
  await assert.rejects(() => getArtisanPrivacyIncident(DB, incident.incident_id, {
    subject: 'other-subject-0001',
    ownerSubject: 'not-owner'
  }), (error) => error.status === 403);

  const grant = await grantArtisanSupportAccess(DB, {
    requestId: 'artisan-sgr-enable-0001',
    participantId: person.participant_id,
    supportSubject: 'coach-subject-0002'
  }, owner);
  const revoked = await revokeArtisanSupportAccess(DB, {
    requestId: 'artisan-sgr-revoke-0001',
    grantId: grant.grant_id
  }, owner);
  assert.equal(revoked.status, 'REVOKED');
  await assert.rejects(() => sendArtisanSupportMessage(DB, {
    requestId: 'artisan-smsg-revoked-0001',
    grantId: grant.grant_id,
    bodySummary: 'Should fail after revocation.'
  }, owner), /Active support grant/);
});
