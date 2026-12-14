import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getOffertoryPrivacyPreferences,
  revokeOffertoryPrivacyConsents,
  updateOffertoryPrivacyPreferences
} from '../src/offertory-privacy-preferences-service.js';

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

test('Offertory privacy preferences update and revoke enforce consent without live email', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const donor = {subject: 'donor-subject-0001', ownerSubject: 'donor-subject-0001'};

  const empty = await getOffertoryPrivacyPreferences(DB, donor.subject, donor);
  assert.equal(empty.exists, false);
  assert.equal(empty.privacy_visibility, 'PRIVATE');
  assert.equal(empty.live_email_enabled, false);

  const updated = await updateOffertoryPrivacyPreferences(DB, {
    requestId: 'offertory-privacy-update-0001',
    accountSubject: donor.subject,
    privacyVisibility: 'PARISH_VISIBLE',
    channelPreference: 'IN_APP',
    directoryDisplay: true,
    marketingOptIn: true,
    exportConsent: true,
    consentVersion: 'offertory-privacy-v1',
    expectedVersion: 0
  }, donor);
  assert.equal(updated.content_version, 1);
  assert.equal(updated.directory_display, true);
  assert.equal(updated.marketing_opt_in, true);
  assert.equal(updated.export_consent, true);
  assert.equal(updated.live_email_sent, false);
  assert.equal(updated.faith_scope, 'CATHOLIC');

  const replay = await updateOffertoryPrivacyPreferences(DB, {
    requestId: 'offertory-privacy-update-0001',
    accountSubject: donor.subject,
    privacyVisibility: 'PARISH_VISIBLE',
    channelPreference: 'IN_APP',
    directoryDisplay: true,
    marketingOptIn: true,
    exportConsent: true,
    consentVersion: 'offertory-privacy-v1',
    expectedVersion: 0
  }, donor);
  assert.equal(replay.idempotent, true);

  await assert.rejects(() => updateOffertoryPrivacyPreferences(DB, {
    requestId: 'offertory-privacy-update-0002',
    accountSubject: donor.subject,
    privacyVisibility: 'PRIVATE',
    channelPreference: 'NONE',
    directoryDisplay: false,
    marketingOptIn: false,
    exportConsent: false,
    expectedVersion: 0
  }, donor), (error) => error.status === 409);

  await assert.rejects(() => updateOffertoryPrivacyPreferences(DB, {
    requestId: 'offertory-privacy-hebrew-0001',
    accountSubject: donor.subject,
    privacyVisibility: 'PRIVATE',
    channelPreference: 'NONE',
    storefrontKey: 'HEBREW_JEWISH'
  }, donor), (error) => error.status === 403);

  await assert.rejects(() => updateOffertoryPrivacyPreferences(DB, {
    requestId: 'offertory-privacy-other-0001',
    accountSubject: donor.subject,
    privacyVisibility: 'PRIVATE',
    channelPreference: 'NONE'
  }, {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'}), (error) => error.status === 403);

  const revoked = await revokeOffertoryPrivacyConsents(DB, {
    requestId: 'offertory-privacy-revoke-0001',
    accountSubject: donor.subject
  }, donor);
  assert.equal(revoked.revoked, true);
  assert.equal(revoked.directory_display, false);
  assert.equal(revoked.marketing_opt_in, false);
  assert.equal(revoked.export_consent, false);
  assert.equal(revoked.privacy_visibility, 'PRIVATE');
  assert.equal(revoked.channel_preference, 'NONE');
  assert.equal(revoked.live_email_enabled, false);

  const loaded = await getOffertoryPrivacyPreferences(DB, donor.subject, donor);
  assert.equal(loaded.exists, true);
  assert.equal(loaded.marketing_opt_in, false);
  assert.equal(loaded.export_consent, false);
  assert.equal(loaded.directory_display, false);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM offertory_privacy_preference_commands').get().n, 2);
});
