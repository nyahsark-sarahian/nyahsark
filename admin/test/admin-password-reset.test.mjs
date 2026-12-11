import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {
  assertAdminPasswordResetCleared,
  completeAdminPasswordReset,
  getAdminPasswordReset,
  observeAdminPasswordReset
} from '../src/admin-password-reset.js';

const migration = readFileSync(new URL('../migrations/0131_admin_password_resets.sql', import.meta.url), 'utf8');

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

const SUBJECT = '11111111-2222-4333-8444-555555555555';

test('password-reset migration creates state without seeding an administrator identity', () => {
  const {sqlite} = d1();
  assert.equal(sqlite.prepare('SELECT count(*) AS count FROM admin_password_resets').get().count, 0);
  const indexes = sqlite.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='admin_password_resets'").all().map(row => row.name);
  assert.equal(indexes.includes('admin_password_reset_schema_v1'), true);
  assert.doesNotMatch(migration, /@[a-z0-9.-]+|[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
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
