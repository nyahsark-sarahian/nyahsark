import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  accessibilityContract,
  getHealthAlert,
  getHealthStatus,
  getPrivacyPreferences,
  getRollbackSmoke,
  listHealthAlerts,
  recordHealthAlert,
  recordHealthSnapshot,
  recordRollbackSmoke,
  revokePrivacyPreferences,
  setPrivacyPreferences
} from '../src/storefront-privacy-health-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8')
]));
const buyer = {subject: 'buyer-subject-0001', ownerSubject: 'not-owner'};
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

test('COM-T31 privacy preferences and production health stay unprofiled', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  const vacant = await getPrivacyPreferences(DB, buyer);
  assert.equal(vacant.state, 'empty');
  assert.equal(vacant.marketing_opt_in, false);
  assert.equal(vacant.last_storefront_preference, null);
  assert.equal(vacant.skip_selector, false);
  assert.equal(vacant.never_skips_root, true);
  assert.equal(vacant.religious_profile, false);
  assert.equal(vacant.account_subject, undefined);

  const contract = accessibilityContract();
  assert.equal(contract.skip_link, true);
  assert.equal(contract.never_skips_root, true);
  assert.equal(contract.religious_profiling, false);
  assert.equal(contract.keyboard_available, true);

  await assert.rejects(() => setPrivacyPreferences(DB, {
    requestId: 'cpriv-hebrew-00000001',
    storefrontKey: 'HEBREW_JEWISH',
    marketingOptIn: false
  }, buyer), (error) => error.status === 403);

  await assert.rejects(() => setPrivacyPreferences(DB, {
    requestId: 'cpriv-last-hebrew-0001',
    lastStorefrontPreference: 'HEBREW_JEWISH'
  }, buyer), (error) => error.status === 403);

  await assert.rejects(() => setPrivacyPreferences(DB, {
    requestId: 'cpriv-skip-0000000001',
    skipSelector: true
  }, buyer), (error) => error.status === 400);

  await assert.rejects(() => setPrivacyPreferences(DB, {
    requestId: 'cpriv-religion-000001',
    religion: 'Catholic'
  }, buyer), (error) => error.status === 400);

  await assert.rejects(() => setPrivacyPreferences(DB, {
    requestId: 'cpriv-email-00000001',
    liveEmailSent: true
  }, buyer), (error) => error.status === 400);

  const saved = await setPrivacyPreferences(DB, {
    requestId: 'cpriv-set-0000000001',
    marketingOptIn: true,
    reducedMotionPref: true,
    lastStorefrontPreference: 'CATHOLIC_CHRISTIAN'
  }, buyer);
  assert.equal(saved.state, 'ready');
  assert.equal(saved.marketing_opt_in, true);
  assert.equal(saved.reduced_motion_pref, true);
  assert.equal(saved.last_storefront_preference, 'CATHOLIC_CHRISTIAN');
  assert.equal(saved.skip_selector, false);
  assert.equal(saved.never_skips_root, true);
  assert.equal(saved.faith_inferred, false);
  assert.equal(saved.live_email_sent, false);
  assert.equal(saved.account_subject, undefined);

  const replay = await setPrivacyPreferences(DB, {
    requestId: 'cpriv-set-0000000001',
    marketingOptIn: true,
    reducedMotionPref: true,
    lastStorefrontPreference: 'CATHOLIC_CHRISTIAN'
  }, buyer);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.preference_id, saved.preference_id);

  const revoked = await revokePrivacyPreferences(DB, {requestId: 'cpriv-revoke-0000001'}, buyer);
  assert.equal(revoked.marketing_opt_in, false);
  assert.equal(revoked.last_storefront_preference, null);
  assert.equal(revoked.reduced_motion_pref, true);
  assert.equal(revoked.revoked, true);

  const afterRevoke = await getPrivacyPreferences(DB, buyer);
  assert.equal(afterRevoke.marketing_opt_in, false);
  assert.equal(afterRevoke.last_storefront_preference, null);
  assert.equal(afterRevoke.reduced_motion_pref, true);

  const health = await getHealthStatus(DB, buyer);
  assert.equal(health.status, 'HEALTHY');
  assert.equal(health.recorded, false);
  assert.equal(health.religious_profiling, false);
  assert.equal(health.can_record, false);
  assert.equal(health.dual_entry_retained, true);
  assert.equal(health.catholic_only_root, false);

  await assert.rejects(() => recordHealthSnapshot(DB, {
    requestId: 'chsnap-buyer-00000001',
    status: 'HEALTHY',
    summary: 'Buyer cannot record health snapshots.'
  }, buyer), (error) => error.status === 403);

  await assert.rejects(() => recordHealthAlert(DB, {
    requestId: 'chalert-buyer-0000001',
    kind: 'ACCESS',
    summary: 'Buyer cannot record alerts.'
  }, buyer), (error) => error.status === 403);

  await assert.rejects(() => recordHealthSnapshot(DB, {
    requestId: 'chsnap-deploy-0000001',
    status: 'HEALTHY',
    summary: 'Live deploy is refused.',
    liveDeployExecuted: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => recordHealthSnapshot(DB, {
    requestId: 'chsnap-hebrew-0000001',
    status: 'HEALTHY',
    summary: 'Hebrew goods are not invented.',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  const snapshot = await recordHealthSnapshot(DB, {
    requestId: 'chsnap-owner-00000001',
    status: 'ROLLBACK_READY',
    summary: 'Sandbox health is recorded without religious profiling.'
  }, owner);
  assert.equal(snapshot.status, 'ROLLBACK_READY');
  assert.equal(snapshot.religious_profiling, false);
  assert.equal(snapshot.live_deploy_executed, false);
  assert.equal(snapshot.dual_entry_retained, true);

  const snapshotReplay = await recordHealthSnapshot(DB, {
    requestId: 'chsnap-owner-00000001',
    status: 'ROLLBACK_READY',
    summary: 'Sandbox health is recorded without religious profiling.'
  }, owner);
  assert.equal(snapshotReplay.idempotent, true);

  const recorded = await getHealthStatus(DB, buyer);
  assert.equal(recorded.recorded, true);
  assert.equal(recorded.status, 'ROLLBACK_READY');
  assert.equal(recorded.can_record, false);

  const alert = await recordHealthAlert(DB, {
    requestId: 'chalert-owner-0000001',
    kind: 'ISOLATION',
    summary: 'Unauthorized cross-store access is refused.'
  }, owner);
  assert.equal(alert.kind, 'ISOLATION');
  assert.equal(alert.live_email_sent, false);

  const listed = await listHealthAlerts(DB, owner);
  assert.equal(listed.state, 'ready');
  assert.equal(listed.items.length, 1);
  await assert.rejects(() => listHealthAlerts(DB, buyer), (error) => error.status === 403);

  const opened = await getHealthAlert(DB, alert.alert_id, owner);
  assert.equal(opened.alert_id, alert.alert_id);
  await assert.rejects(() => getHealthAlert(DB, 'chalert-missing-00000001', owner), (error) => error.status === 404);

  await assert.rejects(() => recordRollbackSmoke(DB, {
    requestId: 'chsmoke-root-00000001',
    catholicOnlyRoot: true,
    summary: 'Catholic-only root is refused.'
  }, owner), (error) => error.status === 400);

  const smoke = await recordRollbackSmoke(DB, {
    requestId: 'chsmoke-owner-0000001',
    summary: 'Dual-entry rollback smoke retains both choices.'
  }, owner);
  assert.equal(smoke.dual_entry_retained, true);
  assert.equal(smoke.catholic_only_root, false);
  assert.equal(smoke.live_deploy_executed, false);

  const latestSmoke = await getRollbackSmoke(DB, owner);
  assert.equal(latestSmoke.smoke_id, smoke.smoke_id);
  await assert.rejects(() => getRollbackSmoke(DB, buyer), (error) => error.status === 403);

  assert.equal(sqlite.prepare(
    "SELECT schema_level FROM catalog_schema_readiness ORDER BY schema_level DESC LIMIT 1"
  ).get().schema_level, 168);
});
