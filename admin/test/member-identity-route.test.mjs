import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {resetEntrypointReadinessForTest} = entrypoint;

const origin = 'https://nyahsark.com';
const BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const AUTH_SOURCE = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    sqlite,
    DB: {
      prepare(sql) { return wrap(sql); },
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
    }
  };
}

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: origin,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    SUPABASE_URL: 'https://nyahsark-member-identity-route.supabase.co/',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_member_identity_route_test',
    SARAH_AUTH_SUB: '11111111-2222-4333-8444-555555555555',
    MEMBER_BOOTSTRAP_SECRET: BOOTSTRAP,
    MEMBER_SESSION_PEPPER: 'local-member-session-pepper-32chars!!',
    MEMBER_ARGON2_MEMORY: '8192',
    MEMBER_ARGON2_PASSES: '1',
    DB
  };
}

test('member app routes are not the owner admin gate and still fail closed without a session', async () => {
  assert.match(AUTH_SOURCE, /Verified administrator password sign-in required/);
  assert.equal(/member_accounts|OWNER_SUPERADMIN/.test(AUTH_SOURCE), false);
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {DB} = database();
  const env = environment(DB);
  const home = await entrypoint.default.fetch(new Request(origin + '/api/app/home'), env);
  assert.equal(home.status, 401);
  const admin = await entrypoint.default.fetch(new Request('https://thearkadmin.nyahsark.com/api/admin/artworks'), env);
  assert.equal(admin.status, 401);
  const boot = await entrypoint.default.fetch(new Request(origin + '/api/app/bootstrap', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Origin: origin,
      'X-Nyahsark-Bootstrap': BOOTSTRAP
    },
    body: JSON.stringify({
      request_id: 'member-route-boot-0001',
      handle: 'sandbox-owner',
      password: 'CorrectHorseBattery-1'
    })
  }), env);
  assert.equal(boot.status, 201);
  const created = await boot.json();
  assert.equal(created.role, 'OWNER_SUPERADMIN');
  assert.equal(created.must_change_password, true);
});
