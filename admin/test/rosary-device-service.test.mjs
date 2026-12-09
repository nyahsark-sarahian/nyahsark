import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {
  createRosarySupportedCapability,
  listRosaryDevices,
  registerRosaryDevice
} from '../src/rosary-device-service.js';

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

test('rosary devices require a supported capability matrix and never claim unverified hardware', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const account = await createRosaryAccount(DB, {
    requestId: 'rosary-account-for-device-0001',
    accountSubject: 'rosary-user-device-0001',
    displayName: 'Maria',
    preferredLanguage: 'en'
  }, actor);
  const unsupported = await createRosarySupportedCapability(DB, {
    requestId: 'rosary-capability-unsupported-0001',
    modelCode: 'proto-unknown',
    displayName: 'Unsupported prototype',
    firmwareMin: '0.0.0',
    transport: 'UNKNOWN',
    pairingSupported: false,
    lightingSupported: false,
    offlinePrayerSupported: false
  }, actor);
  await assert.rejects(() => registerRosaryDevice(DB, {
    requestId: 'rosary-device-reject-0001',
    accountId: account.account_id,
    capabilityId: unsupported.capability_id,
    publicLabel: 'Prototype',
    serialToken: 'serial-token-0001'
  }, actor), (error) => error.status === 409 && error.details?.code === 'ROSARY_CAPABILITY_UNSUPPORTED');
  const capability = await createRosarySupportedCapability(DB, {
    requestId: 'rosary-capability-supported-0001',
    modelCode: 'sarahian-ble-1',
    displayName: 'Sarahian BLE Rosary 1',
    firmwareMin: '1.0.0',
    transport: 'BLE',
    pairingSupported: true,
    lightingSupported: true,
    offlinePrayerSupported: false
  }, actor);
  const device = await registerRosaryDevice(DB, {
    requestId: 'rosary-device-register-0001',
    accountId: account.account_id,
    capabilityId: capability.capability_id,
    publicLabel: 'Home rosary',
    serialToken: 'serial-token-0002'
  }, actor);
  assert.equal(device.connection_status, 'REGISTERED');
  assert.equal(device.hardware_claim_verified, false);
  const listed = await listRosaryDevices(DB, account.account_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].hardware_claim_verified, false);
});
