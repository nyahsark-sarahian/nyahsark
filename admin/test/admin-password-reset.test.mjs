import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {
  assertAdminPasswordResetCleared,
  completeAdminPasswordReset,
  ensureAdminPasswordResetSchema,
  getAdminPasswordReset,
  observeAdminPasswordReset,
  resetAdminPasswordResetSchemaForTest
} from '../src/admin-password-reset.js';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';

const migration = readFileSync(new URL('../migrations/0164_admin_password_resets.sql', import.meta.url), 'utf8');
const READY_SCHEMA_REVISION = 'nyahsark-schema-readiness-2026-12-15-c:level-1';
const PROBE_SCHEMA = 'CREATE TABLE catalog_schema_probe(id TEXT);';

function d1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(migration);
  const statement = sql => {
    let values = [];
    return {
      bind(...next) { values = next; return this; },
      first() { return sqlite.prepare(sql).get(...values) ?? null; },
      run() {
        const meta = sqlite.prepare(sql).run(...values);
        return {meta: {changes: Number(meta.changes)}};
      }
    };
  };
  return {sqlite, DB: {prepare(sql) { return statement(sql); }}};
}

function schemaD1({migrated = false} = {}) {
  const sqlite = new DatabaseSync(':memory:');
  if (migrated) sqlite.exec(migration);
  const metrics = {execs: 0, sentinelReads: 0};
  const DB = {
    prepare(sql) {
      if (/FROM sqlite_master/u.test(sql)) metrics.sentinelReads += 1;
      let values = [];
      return {
        bind(...next) { values = next; return this; },
        first() { return sqlite.prepare(sql).get(...values) ?? null; }
      };
    },
    async exec(sql) {
      metrics.execs += 1;
      sqlite.exec(sql);
    }
  };
  return {sqlite, DB, metrics};
}

function combinedSchemaD1({
  migrated = false,
  interleaveMigration = false,
  failCombinedRead = false,
  failSentinelRead = false,
  malformedCombinedProof = false
} = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(`CREATE TABLE catalog_schema_readiness(
    schema_level INTEGER PRIMARY KEY,
    schema_revision TEXT NOT NULL,
    schema_version INTEGER NOT NULL,
    verified_at INTEGER NOT NULL
  )`);
  sqlite.prepare(`INSERT INTO catalog_schema_readiness(
    schema_level,schema_revision,schema_version,verified_at
  ) VALUES(1,?,0,1)`).run(READY_SCHEMA_REVISION);
  if (migrated) sqlite.exec(migration);
  const metrics = {prepared: [], execs: 0};
  let injected = false;
  const DB = {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      metrics.prepared.push(normalized);
      let values = [];
      return {
        bind(...next) { values = next; return this; },
        first() {
          if (/^SELECT marker\.schema_revision,/u.test(normalized)) {
            if (failCombinedRead) throw new Error('simulated combined schema readiness failure');
            const row = sqlite.prepare(sql).get(...values) ?? null;
            return malformedCombinedProof && row
              ? {...row, admin_password_reset_schema_ready: 2}
              : row;
          }
          if (/^SELECT 1 AS ready FROM sqlite_master/u.test(normalized)) {
            if (interleaveMigration && !injected) {
              injected = true;
              sqlite.exec(migration);
            }
            if (failSentinelRead) throw new Error('simulated password-reset sentinel failure');
          }
          return sqlite.prepare(sql).get(...values) ?? null;
        }
      };
    },
    async exec(sql) {
      metrics.execs += 1;
      sqlite.exec(sql);
    }
  };
  return {sqlite, DB, metrics, get injected() { return injected; }};
}

const SUBJECT = '11111111-2222-4333-8444-555555555555';

test('password-reset migration creates state without seeding an administrator identity', () => {
  const {sqlite} = d1();
  assert.equal(sqlite.prepare('SELECT count(*) AS count FROM admin_password_resets').get().count, 0);
  const indexes = sqlite.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='admin_password_resets'").all().map(row => row.name);
  assert.equal(indexes.includes('admin_password_reset_schema_v1'), true);
  assert.doesNotMatch(migration, /@[a-z0-9.-]+|[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
});

test('an exact durable schema sentinel avoids repeated password-reset DDL on cold starts', async () => {
  const {DB, metrics} = schemaD1({migrated: true});
  resetAdminPasswordResetSchemaForTest();
  await ensureAdminPasswordResetSchema(DB, migration);
  resetAdminPasswordResetSchemaForTest();
  await ensureAdminPasswordResetSchema(DB, migration);
  assert.deepEqual(metrics, {execs: 0, sentinelReads: 2});
  resetAdminPasswordResetSchemaForTest();
});

test('a missing password-reset sentinel applies and verifies migration once', async () => {
  const {sqlite, DB, metrics} = schemaD1();
  resetAdminPasswordResetSchemaForTest();
  await ensureAdminPasswordResetSchema(DB, migration);
  await ensureAdminPasswordResetSchema(DB, migration);
  assert.deepEqual(metrics, {execs: 1, sentinelReads: 2});
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM sqlite_master WHERE type='index' AND name='admin_password_reset_schema_v1' AND tbl_name='admin_password_resets'").get().count, 1);

  resetAdminPasswordResetSchemaForTest();
  await ensureAdminPasswordResetSchema(DB, migration);
  assert.deepEqual(metrics, {execs: 1, sentinelReads: 3});
  resetAdminPasswordResetSchemaForTest();
});

test('healthy schema and password-reset readiness merge two prepared reads into one exact proof', async () => {
  const fixture = combinedSchemaD1({migrated: true});
  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
  await ensureSchema(fixture.DB, PROBE_SCHEMA);
  await ensureAdminPasswordResetSchema(fixture.DB, migration);
  assert.equal(fixture.metrics.prepared.length, 2);
  assert.match(fixture.metrics.prepared[0], /^SELECT marker\.schema_revision,/u);
  assert.match(fixture.metrics.prepared[1], /^SELECT 1 AS ready FROM sqlite_master/u);
  assert.equal(fixture.metrics.execs, 0);

  fixture.metrics.prepared.length = 0;
  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
  const proof = await ensureSchema(fixture.DB, PROBE_SCHEMA);
  await ensureAdminPasswordResetSchema(fixture.DB, migration, proof);
  assert.equal(fixture.metrics.prepared.length, 1);
  assert.match(fixture.metrics.prepared[0], /^SELECT marker\.schema_revision,/u);
  assert.match(fixture.metrics.prepared[0], /EXISTS \( SELECT 1 FROM sqlite_master/u);
  assert.equal(fixture.metrics.execs, 0);
  const entrypoint = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');
  assert.match(entrypoint, /const schemaReadinessProof = await ensureSchema\(/u);
  assert.match(entrypoint, /ensureAdminPasswordResetSchema\(env\.DB, adminPasswordResetSchema, schemaReadinessProof\)/u);

  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
});

test('a missing combined sentinel retains a fresh reread, first-run repair, and exact verification', async () => {
  const fixture = combinedSchemaD1();
  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
  const proof = await ensureSchema(fixture.DB, PROBE_SCHEMA);
  await ensureAdminPasswordResetSchema(fixture.DB, migration, proof);
  assert.equal(fixture.metrics.prepared.length, 3);
  assert.match(fixture.metrics.prepared[0], /^SELECT marker\.schema_revision,/u);
  assert.match(fixture.metrics.prepared[1], /^SELECT 1 AS ready FROM sqlite_master/u);
  assert.match(fixture.metrics.prepared[2], /^SELECT 1 AS ready FROM sqlite_master/u);
  assert.equal(fixture.metrics.execs, 1);
  assert.equal(fixture.sqlite.prepare(`SELECT count(*) AS count FROM sqlite_master
    WHERE type='index' AND name='admin_password_reset_schema_v1'
      AND tbl_name='admin_password_resets'`).get().count, 1);

  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
});

test('a stale missing-sentinel proof adopts an interleaved repair without duplicate DDL', async () => {
  const fixture = combinedSchemaD1({interleaveMigration: true});
  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
  const proof = await ensureSchema(fixture.DB, PROBE_SCHEMA);
  await ensureAdminPasswordResetSchema(fixture.DB, migration, proof);
  assert.equal(fixture.injected, true);
  assert.equal(fixture.metrics.prepared.length, 2);
  assert.match(fixture.metrics.prepared[0], /^SELECT marker\.schema_revision,/u);
  assert.match(fixture.metrics.prepared[1], /^SELECT 1 AS ready FROM sqlite_master/u);
  assert.equal(fixture.metrics.execs, 0);
  assert.equal(fixture.sqlite.prepare(`SELECT count(*) AS count FROM sqlite_master
    WHERE type='index' AND name='admin_password_reset_schema_v1'
      AND tbl_name='admin_password_resets'`).get().count, 1);

  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
});

test('combined and fallback readiness failures remain fail-closed before password-reset DDL', async () => {
  for (const options of [
    {failCombinedRead: true, error: /simulated combined schema readiness failure/, expectedReads: 1},
    {failSentinelRead: true, error: /simulated password-reset sentinel failure/, expectedReads: 2},
    {malformedCombinedProof: true, error: /Catalog schema readiness proof is invalid/, expectedReads: 1}
  ]) {
    const fixture = combinedSchemaD1(options);
    resetSchemaReadinessForTest();
    resetAdminPasswordResetSchemaForTest();
    await assert.rejects(async () => {
      const proof = await ensureSchema(fixture.DB, PROBE_SCHEMA);
      await ensureAdminPasswordResetSchema(fixture.DB, migration, proof);
    }, options.error);
    assert.equal(fixture.metrics.prepared.length, options.expectedReads);
    assert.equal(fixture.metrics.execs, 0);
    assert.equal(fixture.sqlite.prepare(`SELECT count(*) AS count FROM sqlite_master
      WHERE name='admin_password_resets'`).get().count, 0);
  }

  resetSchemaReadinessForTest();
  resetAdminPasswordResetSchemaForTest();
});

test('required reset is observed, gates admin access, and clears only after a later auth update', async () => {
  const {sqlite, DB} = d1();
  sqlite.prepare('INSERT INTO admin_password_resets(subject) VALUES(?)').run(SUBJECT);

  const pending = await getAdminPasswordReset(DB, SUBJECT);
  assert.deepEqual(pending, {required: true, observedUpdatedAt: null});
  assert.throws(() => assertAdminPasswordResetCleared(pending), error => error?.status === 403 && error?.code === 'password_change_required');

  const observed = '2026-12-11T22:00:00.000Z';
  assert.deepEqual(await observeAdminPasswordReset(DB, SUBJECT, observed), {required: true});
  await assert.rejects(
    completeAdminPasswordReset(DB, SUBJECT, observed),
    error => error?.status === 409 && error?.code === 'password_change_not_detected'
  );

  assert.deepEqual(
    await completeAdminPasswordReset(DB, SUBJECT, '2026-12-11T22:00:01.000Z'),
    {complete: true}
  );
  const cleared = await getAdminPasswordReset(DB, SUBJECT);
  assert.deepEqual(cleared, {required: false, observedUpdatedAt: observed});
  assert.doesNotThrow(() => assertAdminPasswordResetCleared(cleared));
  assert.ok(sqlite.prepare('SELECT completed_at FROM admin_password_resets WHERE subject=?').get(SUBJECT).completed_at);
});

test('unseeded approved administrators are not forced through the reset flow', async () => {
  const {DB} = d1();
  const clear = await getAdminPasswordReset(DB, SUBJECT);
  assert.deepEqual(clear, {required: false, observedUpdatedAt: null});
  assert.deepEqual(await completeAdminPasswordReset(DB, SUBJECT, '2026-12-11T22:00:00.000Z'), {complete: true});
});
