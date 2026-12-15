import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listCatholicTechnologyOfferings,
  publishCatholicTechnologyOffering
} from '../src/storefront-technology-offering-service.js';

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

async function readyDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return DB;
}

test('T-COM-26 live Catholic technology links catalog and refuse unreleased native apps', async () => {
  const DB = await readyDatabase();
  await assert.rejects(() => publishCatholicTechnologyOffering(DB, {
    requestId: 'ctech-hebrew-0001',
    slug: 'familyties',
    title: 'FamilyTies',
    summary: 'Household calendar and private family workspace.',
    href: '/app/family',
    conceptCode: '04',
    availability: 'LIVE_LOCAL',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => publishCatholicTechnologyOffering(DB, {
    requestId: 'ctech-native-0001',
    slug: 'offertory-app',
    title: 'Offertory',
    summary: 'Native Offertory is not a live website product.',
    href: '/offertory',
    conceptCode: '04',
    availability: 'LIVE_LOCAL'
  }, owner), (error) => error.status === 400);

  const live = await publishCatholicTechnologyOffering(DB, {
    requestId: 'ctech-live-0001',
    slug: 'familyties',
    title: 'FamilyTies',
    summary: 'Household calendar and private family workspace.',
    href: '/app/family',
    conceptCode: '04',
    availability: 'LIVE_LOCAL'
  }, owner);
  assert.equal(live.availability, 'LIVE_LOCAL');
  assert.equal(live.live_presented, true);
  assert.equal(live.native_app_listed, false);
  const replay = await publishCatholicTechnologyOffering(DB, {
    requestId: 'ctech-live-0001',
    slug: 'familyties',
    title: 'FamilyTies',
    summary: 'Household calendar and private family workspace.',
    href: '/app/family',
    conceptCode: '04',
    availability: 'LIVE_LOCAL'
  }, owner);
  assert.equal(replay.idempotent, true);

  const gated = await publishCatholicTechnologyOffering(DB, {
    requestId: 'ctech-gated-0001',
    slug: 'offertory-native',
    title: 'Offertory native app',
    summary: 'Offertory remains a native Catholic app, not a live website listing.',
    href: '/offertory',
    conceptCode: 'GATED-01',
    availability: 'DEPENDENCY_GATED'
  }, owner);
  assert.equal(gated.live_presented, false);

  const publicList = await listCatholicTechnologyOfferings(DB);
  assert.equal(publicList.faith_scope, 'CATHOLIC');
  assert.equal(publicList.native_apps_listed, false);
  assert.deepEqual(publicList.items.map((item) => item.slug), ['familyties']);
  assert.equal(publicList.items[0].href, '/app/family');
  assert.equal(JSON.stringify(publicList).includes('/offertory'), false);

  const adminList = await listCatholicTechnologyOfferings(DB, {includeGated: true});
  assert.equal(adminList.items.length, 2);
  assert.equal(adminList.items.find((item) => item.slug === 'offertory-native').live_presented, false);

  await assert.rejects(
    () => listCatholicTechnologyOfferings(DB, {storefrontKey: 'HEBREW_JEWISH'}),
    (error) => error.status === 403
  );
});
