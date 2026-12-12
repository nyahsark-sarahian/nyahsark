import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  MEMBER_ROLES,
  bootstrapOwner,
  changeMemberPassword,
  createMemberWithRole,
  getAppHome,
  requirePermission,
  revokeMemberSession,
  signInLocal,
  verifyMemberRequest
} from '../src/member-identity-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const SESSION_PEPPER = 'local-member-session-pepper-32chars!!';
const ARGON2 = {memory: 8192, passes: 1};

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

async function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const env = {
    MEMBER_BOOTSTRAP_SECRET: BOOTSTRAP,
    MEMBER_SESSION_PEPPER: SESSION_PEPPER,
    MEMBER_ARGON2_MEMORY: String(ARGON2.memory),
    MEMBER_ARGON2_PASSES: String(ARGON2.passes)
  };
  return {sqlite, DB, env};
}

test('member identity migration is additive, rerunnable, and seals audit rows', async () => {
  const {sqlite} = await fixture();
  sqlite.exec(migrationSql['0128_member_identity.sql']);
  const tables = sqlite.prepare(
    "SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('member_accounts','member_credentials','member_role_assignments','member_sessions','member_commands','member_audit_events')"
  ).get();
  assert.equal(tables.n, 6);
  sqlite.prepare(
    "INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json) VALUES('member-aud-test0001',NULL,'AUTH_DENIED','system','member-req-test0001',?,?)"
  ).run('ab'.repeat(32), '{"ok":false}');
  assert.throws(
    () => sqlite.exec("UPDATE member_audit_events SET action='SIGN_IN' WHERE id='member-aud-test0001'"),
    /MEMBER_AUDIT_IMMUTABLE/
  );
  assert.throws(
    () => sqlite.exec("DELETE FROM member_audit_events WHERE id='member-aud-test0001'"),
    /MEMBER_AUDIT_IMMUTABLE/
  );
});

test('bootstrap requires a one-time env secret and never a committed password', async () => {
  const {DB, env} = await fixture();
  const source = readFileSync(new URL('../src/member-identity-service.js', import.meta.url), 'utf8');
  assert.equal(/password\s*[:=]\s*['"][^'"]+['"]/.test(source), false);
  assert.equal(/SARAH|nyahsark@gmail|DeCicco/i.test(source), false);
  await assert.rejects(
    () => bootstrapOwner(DB, {requestId: 'member-boot-00000001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}, {MEMBER_SESSION_PEPPER: SESSION_PEPPER}),
    (error) => error.status === 503 && /bootstrap secret/i.test(error.message)
  );
  await assert.rejects(
    () => bootstrapOwner(DB, {requestId: 'member-boot-00000002', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}, {...env, MEMBER_BOOTSTRAP_SECRET: 'short'}),
    (error) => error.status === 503
  );
  const created = await bootstrapOwner(DB, {
    requestId: 'member-boot-00000003',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  assert.equal(created.role, 'OWNER_SUPERADMIN');
  assert.equal(created.must_change_password, true);
  assert.equal(created.verifier, 'ARGON2ID');
  assert.equal(Object.hasOwn(created, 'password'), false);
  assert.equal(Object.hasOwn(created, 'password_hash'), false);
  const replay = await bootstrapOwner(DB, {
    requestId: 'member-boot-00000003',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  assert.equal(replay.idempotent, true);
  await assert.rejects(
    () => bootstrapOwner(DB, {requestId: 'member-boot-00000004', handle: 'sandbox-owner-2', password: 'CorrectHorseBattery-2'}, env),
    (error) => error.status === 409
  );
});

test('local verifier is Argon2id with a unique salt and rejects SHA-256 or MD5', async () => {
  const {sqlite, DB, env} = await fixture();
  const source = readFileSync(new URL('../src/member-identity-service.js', import.meta.url), 'utf8')
    + readFileSync(new URL('../src/argon2id.js', import.meta.url), 'utf8');
  assert.match(source, /argon2id/i);
  assert.equal(/createHash\(\s*['"]sha-?256['"]/i.test(source), false);
  assert.equal(/createHash\(\s*['"]md5['"]/i.test(source), false);
  const first = await bootstrapOwner(DB, {
    requestId: 'member-boot-argon-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  const secondEnv = {...env};
  const buyer = await createMemberWithRole(DB, {
    requestId: 'member-create-buyer-0001',
    handle: 'sandbox-buyer',
    password: 'CorrectHorseBattery-1',
    role: 'BUYER'
  }, {accountId: first.account_id, subject: first.account_subject, roles: ['OWNER_SUPERADMIN']}, secondEnv);
  const rows = sqlite.prepare('SELECT salt,phc_hash,algorithm FROM member_credentials WHERE active=1 ORDER BY created_at').all();
  assert.equal(rows.length, 2);
  assert.equal(rows.every((row) => row.algorithm === 'ARGON2ID'), true);
  assert.notEqual(rows[0].salt, rows[1].salt);
  assert.match(rows[0].phc_hash, /^\$argon2id\$v=19\$/);
  assert.match(rows[1].phc_hash, /^\$argon2id\$v=19\$/);
  assert.notEqual(rows[0].phc_hash, rows[1].phc_hash);
  const sha = createHash('sha256').update('CorrectHorseBattery-1').digest('hex');
  assert.equal(rows[0].phc_hash.includes(sha), false);
  assert.equal(buyer.must_change_password, true);
});

test('first local sign-in issues a session that cannot read home until the password changes', async () => {
  const {DB, env} = await fixture();
  await bootstrapOwner(DB, {
    requestId: 'member-boot-change-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  const session = await signInLocal(DB, {
    requestId: 'member-signin-00000001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  assert.equal(session.must_change_password, true);
  assert.match(session.token, /^nya1\./);
  await assert.rejects(
    async () => getAppHome(DB, await verifyMemberRequest(DB, {authorization: `Bearer ${session.token}`}, env)),
    (error) => error.status === 403 && error.details?.code === 'PASSWORD_CHANGE_REQUIRED'
  );
  const changed = await changeMemberPassword(DB, {
    requestId: 'member-pw-0000000001',
    currentPassword: 'CorrectHorseBattery-1',
    nextPassword: 'CorrectHorseBattery-9'
  }, await verifyMemberRequest(DB, {authorization: `Bearer ${session.token}`}, env), env);
  assert.equal(changed.must_change_password, false);
  const home = await getAppHome(DB, await verifyMemberRequest(DB, {authorization: `Bearer ${session.token}`}, env));
  assert.equal(home.state, 'ready');
  assert.equal(home.roles.includes('OWNER_SUPERADMIN'), true);
  await assert.rejects(
    async () => changeMemberPassword(DB, {
      requestId: 'member-pw-0000000002',
      currentPassword: 'CorrectHorseBattery-9',
      nextPassword: 'CorrectHorseBattery-9'
    }, await verifyMemberRequest(DB, {authorization: `Bearer ${session.token}`}, env), env),
    (error) => error.status === 400
  );
});

test('roles are server-enforced, deny-by-default, and ignore browser-sent role values', async () => {
  const {DB, env} = await fixture();
  const owner = await bootstrapOwner(DB, {
    requestId: 'member-boot-rbac-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  await changeMemberPassword(DB, {
    requestId: 'member-pw-rbac-000001',
    currentPassword: 'CorrectHorseBattery-1',
    nextPassword: 'CorrectHorseBattery-9'
  }, {accountId: owner.account_id, subject: owner.account_subject, roles: ['OWNER_SUPERADMIN'], mustChangePassword: true}, env);
  const created = [];
  for (const role of MEMBER_ROLES.filter((name) => name !== 'OWNER_SUPERADMIN')) {
    const member = await createMemberWithRole(DB, {
      requestId: `member-create-${role.toLowerCase()}-0001`,
      handle: `sandbox-${role.toLowerCase().replaceAll('_', '-')}`,
      password: 'TemporaryPass-12',
      role
    }, {accountId: owner.account_id, subject: owner.account_subject, roles: ['OWNER_SUPERADMIN']}, env);
    created.push(member);
    assert.equal(member.roles[0], role);
  }
  const buyerSession = await signInLocal(DB, {
    requestId: 'member-signin-buyer-0001',
    handle: 'sandbox-buyer',
    password: 'TemporaryPass-12'
  }, env);
  await changeMemberPassword(DB, {
    requestId: 'member-pw-buyer-000001',
    currentPassword: 'TemporaryPass-12',
    nextPassword: 'BuyerPassphrase-12'
  }, await verifyMemberRequest(DB, {authorization: `Bearer ${buyerSession.token}`}, env), env);
  const buyer = await verifyMemberRequest(DB, {
    authorization: `Bearer ${buyerSession.token}`,
    requestedRole: 'OWNER_SUPERADMIN',
    headers: {'x-nyahsark-role': 'OWNER_SUPERADMIN'}
  }, env);
  assert.deepEqual(buyer.roles, ['BUYER']);
  assert.equal(requirePermission(buyer, 'app:buyer:read'), true);
  assert.equal(requirePermission(buyer, 'app:marketplace:write'), true);
  assert.equal(requirePermission(buyer, 'app:contractor:apply'), true);
  assert.equal(requirePermission(buyer, 'app:verified:check'), true);
  assert.equal(requirePermission(buyer, 'app:verified:review'), true);
  assert.equal(requirePermission(buyer, 'app:accessibility:read'), true);
  assert.equal(requirePermission(buyer, 'app:accessibility:request'), true);
  assert.equal(requirePermission(buyer, 'app:safeguarding:read'), true);
  assert.equal(requirePermission(buyer, 'app:safeguarding:report'), true);
  assert.equal(requirePermission(buyer, 'app:sacramental:read'), true);
  assert.equal(requirePermission(buyer, 'app:sacramental:request'), true);
  assert.equal(requirePermission(buyer, 'app:charity:read'), true);
  assert.equal(requirePermission(buyer, 'app:charity:inquire'), true);
  assert.equal(requirePermission(buyer, 'app:cyber:read'), true);
  assert.equal(requirePermission(buyer, 'app:cyber:check'), true);
  assert.equal(requirePermission(buyer, 'app:toolkit:read'), true);
  assert.equal(requirePermission(buyer, 'app:toolkit:request'), true);
  assert.equal(requirePermission(buyer, 'app:volunteer:read'), true);
  assert.equal(requirePermission(buyer, 'app:volunteer:apply'), true);
  assert.equal(requirePermission(buyer, 'app:fact:read'), true);
  assert.equal(requirePermission(buyer, 'app:fact:claim'), true);
  assert.equal(requirePermission(buyer, 'app:ethics:read'), true);
  assert.equal(requirePermission(buyer, 'app:ethics:research'), true);
  assert.equal(requirePermission(buyer, 'app:schedule:read'), true);
  assert.equal(requirePermission(buyer, 'app:schedule:request'), true);
  assert.equal(requirePermission(buyer, 'app:tribunal:read'), true);
  assert.equal(requirePermission(buyer, 'app:tribunal:submit'), true);
  assert.equal(requirePermission(buyer, 'app:translate:read'), true);
  assert.equal(requirePermission(buyer, 'app:translate:work'), true);
  assert.equal(requirePermission(buyer, 'app:health:read'), true);
  assert.equal(requirePermission(buyer, 'app:health:research'), true);
  assert.equal(requirePermission(buyer, 'app:ocia:read'), true);
  assert.equal(requirePermission(buyer, 'app:ocia:plan'), true);
  assert.equal(requirePermission(buyer, 'app:triage:read'), true);
  assert.equal(requirePermission(buyer, 'app:triage:request'), true);
  assert.throws(() => requirePermission(buyer, 'app:verified:register'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:accessibility:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:safeguarding:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:safeguarding:refer'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:sacramental:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:charity:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:cyber:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:toolkit:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:volunteer:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:fact:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:ethics:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:schedule:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:tribunal:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:translate:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:health:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:ocia:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:triage:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:accommodate:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:finance:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:ecumenical:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:literacy:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:institute:publish'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:crisis:command'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:clergy:office'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:seminary:form'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:archive:verify'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:heritage:register'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:curia:author'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:rights:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:appointments:coordinate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:synod:moderate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:canon:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:homily:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:liturgy:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:music:direct'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:evangel:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:vocation:review'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:adoration:coordinate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:facilities:coordinate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:manuscript:curate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:language:curate'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:members:write'), (error) => error.status === 403);
  assert.throws(() => requirePermission(buyer, 'app:review:read'), (error) => error.status === 403);
  const buyerHome = await getAppHome(DB, buyer);
  assert.equal(buyerHome.state, 'empty');
  assert.equal(buyerHome.roles.includes('OWNER_SUPERADMIN'), false);
  const reviewerSession = await signInLocal(DB, {
    requestId: 'member-signin-review-0001',
    handle: 'sandbox-reviewer',
    password: 'TemporaryPass-12'
  }, env);
  const reviewer = await verifyMemberRequest(DB, {authorization: `Bearer ${reviewerSession.token}`}, env);
  assert.equal(requirePermission(reviewer, 'app:review:read'), true);
  assert.throws(() => requirePermission(reviewer, 'app:support:read'), (error) => error.status === 403);
  await assert.rejects(
    () => createMemberWithRole(DB, {
      requestId: 'member-create-forged-0001',
      handle: 'sandbox-forged',
      password: 'TemporaryPass-12',
      role: 'OWNER_SUPERADMIN'
    }, buyer, env),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => verifyMemberRequest(DB, {authorization: ''}, env),
    (error) => error.status === 401
  );
});

test('managed identity is preferred over a local password when a provider subject is linked', async () => {
  const {DB, env} = await fixture();
  const owner = await bootstrapOwner(DB, {
    requestId: 'member-boot-managed-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1',
    providerSubject: 'managed-subject-00000001'
  }, env);
  const managed = await verifyMemberRequest(DB, {
    authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.e30.sig'
  }, {
    ...env,
    memberManagedVerifier: async () => ({subject: owner.provider_subject})
  });
  assert.equal(managed.source, 'MANAGED');
  assert.equal(managed.accountId, owner.account_id);
  assert.equal(managed.roles.includes('OWNER_SUPERADMIN'), true);
});

test('revoked sessions and unknown permissions fail closed', async () => {
  const {DB, env} = await fixture();
  await bootstrapOwner(DB, {
    requestId: 'member-boot-revoke-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  const session = await signInLocal(DB, {
    requestId: 'member-signin-revoke-0001',
    handle: 'sandbox-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  await revokeMemberSession(DB, {
    requestId: 'member-signout-00000001',
    token: session.token
  }, env);
  await assert.rejects(
    () => verifyMemberRequest(DB, {authorization: `Bearer ${session.token}`}, env),
    (error) => error.status === 401
  );
  const signedIn = await signInLocal(DB, {
    requestId: 'member-signin-wrong-0001',
    handle: 'sandbox-owner',
    password: 'not-the-password-12'
  }, env).catch((error) => error);
  assert.equal(signedIn.status, 401);
});
