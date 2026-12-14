import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAssignment, respondToArtisanAssignment} from '../src/artisan-assignment-service.js';
import {createArtisanSubmission, reviewArtisanSubmission} from '../src/artisan-submission-service.js';
import {
  advanceArtisanCatalogPublication,
  clearArtisanArtifactRights,
  createArtisanArtifact,
  createArtisanCatalogPublication,
  createArtisanSandboxOrder,
  listPublishedArtisanCatalogProducts
} from '../src/artisan-catalog-bridge-service.js';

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

test('artisan catalog bridge requires approved submission and explicit storefront target', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-bridge-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-for-bridge-0001',
    participantId: person.participant_id,
    title: 'Catalog candidate panel',
    summary: 'Submit a practice panel for catalog review.'
  }, actor);
  await respondToArtisanAssignment(DB, {
    requestId: 'artisan-assignment-accept-for-bridge-0001',
    assignmentId: offered.assignment_id,
    action: 'ACCEPT'
  }, actor);
  const received = await createArtisanSubmission(DB, {
    requestId: 'artisan-submission-for-bridge-0001',
    assignmentId: offered.assignment_id,
    note: 'First catalog candidate',
    assisted: false
  }, actor);
  await assert.rejects(() => createArtisanArtifact(DB, {
    requestId: 'artisan-artifact-create-0001',
    submissionId: received.submission_id,
    title: 'Practice panel'
  }, actor), (error) => error.status === 409);
  const approved = await reviewArtisanSubmission(DB, {
    requestId: 'artisan-submission-approve-for-bridge-0001',
    submissionId: received.submission_id,
    decision: 'APPROVE',
    feedback: 'Meets QC rubric',
    rubricVersion: 'qc-rubric-v1'
  }, actor);
  assert.equal(approved.status, 'APPROVED');
  const artifact = await createArtisanArtifact(DB, {
    requestId: 'artisan-artifact-create-0001',
    submissionId: received.submission_id,
    title: 'Practice panel'
  }, actor);
  assert.equal(artifact.catalog_unassigned, true);
  assert.equal(artifact.rights_status, 'PENDING');
  const publication = await createArtisanCatalogPublication(DB, {
    requestId: 'artisan-publication-create-0001',
    artifactId: artifact.artifact_id,
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    contentClassification: 'NEUTRAL',
    publicTitle: 'Practice panel draft'
  }, actor);
  assert.equal(publication.status, 'DRAFT');
  assert.equal(publication.published, false);
  assert.equal(publication.dual_default, false);
  await assert.rejects(() => createArtisanCatalogPublication(DB, {
    requestId: 'artisan-publication-create-0002',
    artifactId: artifact.artifact_id,
    storefrontKey: 'HEBREW_JEWISH',
    contentClassification: 'CATHOLIC_RELIGIOUS'
  }, actor), (error) => error.status === 400);
  const replay = await createArtisanCatalogPublication(DB, {
    requestId: 'artisan-publication-create-0001',
    artifactId: artifact.artifact_id,
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    contentClassification: 'NEUTRAL',
    publicTitle: 'Practice panel draft'
  }, actor);
  assert.equal(replay.idempotent, true);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM artisan_catalog_publications WHERE status='DRAFT'").get().n, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM artisan_catalog_publications WHERE status='PUBLISHED'").get().n, 0);

  // SRC-05-F024: rights → review → catalog approve → publish → Catholic sandbox order.
  await assert.rejects(() => advanceArtisanCatalogPublication(DB, {
    requestId: 'artisan-publication-advance-blocked-0001',
    publicationId: publication.publication_id
  }, actor), (error) => error.status === 409);
  const rights = await clearArtisanArtifactRights(DB, {
    requestId: 'artisan-rights-clear-0001',
    artifactId: artifact.artifact_id
  }, actor);
  assert.equal(rights.rights_status, 'CLEARED');
  assert.equal(rights.consent_status, 'ITEM_SPECIFIC');
  assert.equal(rights.disability_exposed, false);
  let status = publication.status;
  const advanceIds = [
    'artisan-publication-advance-0001',
    'artisan-publication-advance-0002',
    'artisan-publication-advance-0003',
    'artisan-publication-advance-0004'
  ];
  let published = null;
  for (const requestId of advanceIds) {
    published = await advanceArtisanCatalogPublication(DB, {
      requestId,
      publicationId: publication.publication_id
    }, actor);
    status = published.status;
  }
  assert.equal(status, 'PUBLISHED');
  assert.equal(published.published, true);
  assert.equal(published.private_idd_included, false);
  assert.equal(published.faith_inferred, false);

  const catholicList = await listPublishedArtisanCatalogProducts(DB, 'CATHOLIC_CHRISTIAN');
  assert.equal(catholicList.items.length, 1);
  assert.equal(catholicList.items[0].public_title, 'Practice panel draft');
  assert.equal(catholicList.disability_exposed, false);
  assert.equal('participant_id' in catholicList.items[0], false);
  const hebrewList = await listPublishedArtisanCatalogProducts(DB, 'HEBREW_JEWISH');
  assert.equal(hebrewList.items.length, 0);

  const sandbox = await createArtisanSandboxOrder(DB, {
    requestId: 'artisan-sandbox-order-0001',
    publicationId: publication.publication_id,
    amountCents: 2500
  }, actor);
  assert.equal(sandbox.status, 'SANDBOX_PREPARED');
  assert.equal(sandbox.live_charge_executed, false);
  assert.equal(sandbox.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(sandbox.disability_exposed, false);
  assert.equal(sandbox.faith_inferred, false);
  const sandboxReplay = await createArtisanSandboxOrder(DB, {
    requestId: 'artisan-sandbox-order-0001',
    publicationId: publication.publication_id,
    amountCents: 2500
  }, actor);
  assert.equal(sandboxReplay.idempotent, true);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_catalog_sandbox_orders').get().n, 1);
});
