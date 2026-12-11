import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {
  authorizeAdminSession,
  approvedAdminSubjects,
  normalizeAdminEmail,
  recoveryEmail,
  superadminBootstrapPlan
} from '../src/admin-auth-design.js';
import {requireSupabase} from '../src/auth.js';
import {normalizeAdminEmail as uiNormalize, recoveryEmail as uiRecovery} from '../ui/auth/email-only-login.js';

const authSource = readFileSync(new URL('../src/auth.js', import.meta.url), 'utf8');
const signin = readFileSync(new URL('../ui/auth/password-signin.js', import.meta.url), 'utf8');
const recovery = readFileSync(new URL('../ui/auth/request-recovery.js', import.meta.url), 'utf8');
const adminHtml = readFileSync(new URL('../ui/admin.html', import.meta.url), 'utf8');
const designSource = readFileSync(new URL('../src/admin-auth-design.js', import.meta.url), 'utf8');
const memberIdentityPath = new URL('../src/member-identity-service.js', import.meta.url);

test('tracked admin verifier uses a bounded environment allowlist with legacy fallback', () => {
  assert.match(authSource, /adminSubjects\(env\)/);
  assert.match(authSource, /\['aal1', 'aal2'\]\.includes\(claims\.aal\)/);
  assert.match(authSource, /app_metadata\?\.role !== 'superadmin'/);
  assert.equal(/OWNER_SUPERADMIN|SarahDeCicco/.test(authSource), false);
  assert.match(signin, /config\?\.subjects/);
  assert.match(signin, /\/api\/admin\/auth\/password-change\/status/);
  assert.match(signin, /\/api\/admin\/auth\/password-change\/complete/);
  assert.match(adminHtml, /id="password-change"/);
});

test('local login is email-only and does not map a username alias or hard-code recovery', () => {
  assert.equal(normalizeAdminEmail('SarahDeCicco'), null);
  assert.equal(normalizeAdminEmail('  Owner@Example.COM  '), 'owner@example.com');
  assert.equal(normalizeAdminEmail('not-an-email'), null);
  assert.equal(recoveryEmail('Owner@Example.COM'), 'owner@example.com');
  assert.equal(recoveryEmail('SarahDeCicco'), null);
  assert.equal(uiNormalize('SarahDeCicco'), null);
  assert.equal(uiRecovery('Owner@Example.COM'), 'owner@example.com');

  assert.equal(/SarahDeCicco/.test(signin + recovery + adminHtml), false);
  assert.equal(/nyahsark@gmail\.com/.test(signin + recovery), false);
  assert.match(adminHtml, /<label>Email<input name="email" type="email"/);
  assert.doesNotMatch(adminHtml, /Username or email/);
  assert.match(signin, /normalizeAdminEmail/);
  assert.match(recovery, /recoveryEmail/);
  assert.match(recovery, /form\.elements\.email/);
});

test('approved admin subjects come from env allowlist or SARAH_AUTH_SUB, never a hardcoded UUID', () => {
  assert.deepEqual(approvedAdminSubjects({}), []);
  assert.deepEqual(
    approvedAdminSubjects({SARAH_AUTH_SUB: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'}),
    ['aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee']
  );
  assert.deepEqual(
    approvedAdminSubjects({
      SARAH_AUTH_SUB: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      ADMIN_AUTH_SUBJECTS: '11111111-2222-4333-8444-555555555555,aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'
    }),
    ['11111111-2222-4333-8444-555555555555', 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee']
  );
  assert.deepEqual(approvedAdminSubjects({ADMIN_AUTH_SUBJECTS: 'not-a-uuid'}), []);
  assert.deepEqual(approvedAdminSubjects({ADMIN_AUTH_SUBJECTS: '11111111-2222-4333-8444-555555555555,11111111-2222-4333-8444-555555555555'}), []);
  assert.equal(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(designSource), false);
});

function verifiedClient({subject, user}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    auth: {
      async getClaims() {
        return {data: {claims: {
          iss: 'https://example-admin.supabase.co/auth/v1',
          sub: subject,
          aud: 'authenticated',
          role: 'authenticated',
          aal: 'aal1',
          exp: now + 600,
          amr: [{method: 'password', timestamp: now}]
        }}};
      },
      async getUser() { return {data: {user}}; }
    }
  };
}

test('trusted superadmin metadata and current user timestamp bind the verified identity', async () => {
  const subject = '11111111-2222-4333-8444-555555555555';
  const env = {
    SUPABASE_URL: 'https://example-admin.supabase.co/',
    ADMIN_AUTH_SUBJECTS: subject
  };
  const request = new Request('https://admin.example.test/api/admin/auth/password-change/status', {
    headers: {Authorization: 'Bearer header.payload.signature'}
  });
  const user = {
    id: subject,
    email_confirmed_at: '2026-12-11T22:00:00.000Z',
    updated_at: '2026-12-11T22:30:00.000Z',
    app_metadata: {role: 'superadmin', must_change_password: true}
  };

  const identity = await requireSupabase(request, env, verifiedClient({subject, user}));
  assert.deepEqual(identity, {subject, updatedAt: user.updated_at});

  await assert.rejects(
    requireSupabase(request, env, verifiedClient({subject, user: {...user, app_metadata: {role: 'viewer', must_change_password: true}}})),
    error => error?.status === 401
  );
  await assert.rejects(
    requireSupabase(request, env, verifiedClient({subject, user: {...user, updated_at: 'not-a-time'}})),
    error => error?.status === 401
  );
});

test('AAL2 is required for privileged admin writes and not for ordinary reads', () => {
  const env = {SARAH_AUTH_SUB: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'};
  const read = authorizeAdminSession({sub: env.SARAH_AUTH_SUB, aal: 'aal1'}, env, {privilege: 'read'});
  const blocked = authorizeAdminSession({sub: env.SARAH_AUTH_SUB, aal: 'aal1'}, env, {privilege: 'write'});
  const stepped = authorizeAdminSession({sub: env.SARAH_AUTH_SUB, aal: 'aal2'}, env, {privilege: 'write'});
  const stranger = authorizeAdminSession({sub: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff', aal: 'aal2'}, env, {privilege: 'write'});
  assert.equal(read.ok, true);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'step-up');
  assert.equal(stepped.ok, true);
  assert.equal(stranger.ok, false);
  assert.equal(stranger.reason, 'subject');
});

test('superadmin bootstrap is env-secret and managed-IdP preferred, with no hardcoded identity', () => {
  const plan = superadminBootstrapPlan({
    MEMBER_BOOTSTRAP_SECRET: 'local-member-bootstrap-secret-32chars'
  });
  assert.equal(plan.ok, true);
  assert.equal(plan.provider, 'MANAGED_IDP_PREFERRED');
  assert.equal(plan.localVerifier, 'ARGON2ID');
  assert.equal(plan.role, 'OWNER_SUPERADMIN');
  assert.equal(plan.mustChangePassword, true);
  assert.equal(plan.productionAccountCreation, 'OWNER_GATED');
  assert.equal(plan.liveCutover, false);
  assert.equal(plan.username, undefined);
  assert.equal(plan.password, undefined);
  assert.equal(plan.subject, undefined);
  assert.equal(plan.secret, undefined);

  const missing = superadminBootstrapPlan({});
  assert.equal(missing.ok, false);
  assert.equal(missing.reason, 'bootstrap-secret');

  const rejected = superadminBootstrapPlan(
    {MEMBER_BOOTSTRAP_SECRET: 'local-member-bootstrap-secret-32chars'},
    {username: 'Mark', password: 'not-a-real-password-value', subject: 'hardcoded-sub'}
  );
  assert.equal(rejected.ok, false);
  assert.equal(rejected.reason, 'hardcoded-identity');

  if (existsSync(memberIdentityPath)) {
    const memberIdentity = readFileSync(memberIdentityPath, 'utf8');
    assert.match(memberIdentity, /MEMBER_BOOTSTRAP_SECRET/);
    assert.match(memberIdentity, /must_change_password/);
    assert.doesNotMatch(memberIdentity, /password\s*[:=]\s*['"][^'"]{8,}['"]/);
  }
  assert.doesNotMatch(designSource, /password\s*[:=]\s*['"][^'"]{8,}['"]/);
});
