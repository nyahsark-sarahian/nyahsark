import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {collectLimited, declaredBodyTooLarge, readBodyLimited} from '../src/body.js';
import {bootstrapCommandPlan} from '../src/bootstrap.js';
import {createAdminProfile, issueSession} from '../src/sessions.js';
import {unseal} from '../src/seal.js';
import {createDraft, faithConsentCurrent, patchDraft, transition} from '../src/workflow.js';
import {issueSyntheticApplicant} from '../src/sessions.js';
import {call, context} from './helpers.mjs';

const now = '2026-11-26T12:00:00.000Z';

async function readyAdmin(ctx, role, subject) {
  const profileId = await createAdminProfile(ctx.db, ctx.env, {
    subject, alias: `${role}.${subject}`, role, status: 'bootstrap_local', mustChangePassword: false,
    mfa: true, recovery: true, notice: true, now
  });
  const token = await issueSession(ctx.db, {
    actorType: 'admin', subject, profileId, role, assurance: 'aal2_totp', purpose: 'admin_access', authTime: now, now
  });
  return {profileId, token};
}

test('motivation is stored only with the current optional consent', async () => {
  const {app, db, env} = context({env: {LOCAL_SYNTHETIC_DEMO: 'yes'}});
  const denied = await call(app, 'POST', '/api/local/synthetic-application', {
    body: {
      email: 'synthetic+local-demo@example.test', confirmSynthetic: true, adultConfirmed: true,
      motivation: 'faith', consents: ['privacy_notice', 'application_processing']
    }
  });
  assert.equal(denied.status, 201);
  assert.equal(db.get('SELECT motivation_envelope AS value FROM applications').value, null);
  const allowedApp = context({env: {LOCAL_SYNTHETIC_DEMO: 'yes'}});
  const allowed = await call(allowedApp.app, 'POST', '/api/local/synthetic-application', {
    body: {
      email: 'synthetic+local-demo@example.test', confirmSynthetic: true, adultConfirmed: true, motivation: 'faith',
      consents: ['privacy_notice', 'application_processing', 'faith_motivation']
    }
  });
  assert.equal(allowed.status, 201);
  const stored = allowedApp.db.get('SELECT id, motivation_envelope FROM applications');
  assert.equal(String(stored.motivation_envelope).includes('faith'), false);
  const opened = await unseal(allowedApp.env, 'applications', stored.id, 'motivation', JSON.parse(stored.motivation_envelope));
  assert.equal(opened.value, 'faith');
  const stale = context();
  const applicant = await issueSyntheticApplicant(stale.db, stale.env, 'synthetic+stale@example.test', () => now);
  const application = await createDraft(stale.db, stale.env, {applicantId: applicant.applicantId, now});
  stale.db.run(`INSERT INTO application_consents(id, application_id, consent_key, granted, notice_version, created_at)
    VALUES ('con_old', ?, 'faith_motivation', 1, 'old-version', ?)`, [application.id, now]);
  assert.equal(faithConsentCurrent(stale.db, application.id), false);
  const patched = await patchDraft(stale.db, stale.env, application, {motivation: 'faith', now});
  assert.equal(patched.motivation_envelope, null);
});

test('password change fails closed unless the local provider proof matches the account', async () => {
  const blocked = context({useDefaultPassword: true});
  const blockedProfile = await createAdminProfile(blocked.db, blocked.env, {
    subject: 'synthetic-default', alias: 'default.admin', role: 'superadmin', status: 'bootstrap_local', mustChangePassword: true, now
  });
  const blockedToken = await issueSession(blocked.db, {
    actorType: 'admin', subject: 'synthetic-default', profileId: blockedProfile, role: 'superadmin',
    assurance: 'aal1_password', purpose: 'bootstrap_password', authTime: now, now
  });
  const refused = await call(blocked.app, 'POST', '/api/admin/bootstrap/password', {
    token: blockedToken, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.equal(refused.status, 409);
  assert.equal(refused.json.code, 'provider_unavailable');
  assert.equal(blocked.db.get('SELECT must_change_password AS flag FROM admin_profiles').flag, 1);

  const mismatch = context({
    password: {async change() {
      return {
        accepted: true, storedPassword: false, remoteAccountChanged: false, localOnly: true,
        operation: 'password_change', provider: 'local_test_double', subject: 'other-subject',
        profileId: 'other-profile', transactionId: 'txn-mismatch'
      };
    }}
  });
  const mismatchProfile = await createAdminProfile(mismatch.db, mismatch.env, {
    subject: 'synthetic-mismatch', alias: 'mismatch.admin', role: 'superadmin', status: 'bootstrap_local', mustChangePassword: true, now
  });
  const mismatchToken = await issueSession(mismatch.db, {
    actorType: 'admin', subject: 'synthetic-mismatch', profileId: mismatchProfile, role: 'superadmin',
    assurance: 'aal1_password', purpose: 'bootstrap_password', authTime: now, now
  });
  const mismatched = await call(mismatch.app, 'POST', '/api/admin/bootstrap/password', {
    token: mismatchToken, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.equal(mismatched.status, 409);
  assert.equal(mismatched.json.code, 'provider_mismatch');
  assert.equal(mismatch.db.get('SELECT must_change_password AS flag FROM admin_profiles').flag, 1);

  const atomic = context();
  const atomicProfile = await createAdminProfile(atomic.db, atomic.env, {
    subject: 'synthetic-atomic', alias: 'atomic.admin', role: 'superadmin', status: 'bootstrap_local', mustChangePassword: true, now
  });
  const atomicToken = await issueSession(atomic.db, {
    actorType: 'admin', subject: 'synthetic-atomic', profileId: atomicProfile, role: 'superadmin',
    assurance: 'aal1_password', purpose: 'bootstrap_password', authTime: now, now
  });
  atomic.db.exec(`CREATE TRIGGER fail_password_clear BEFORE UPDATE OF must_change_password ON admin_profiles
    BEGIN SELECT RAISE(ABORT, 'forced_password_failure'); END`);
  const failed = await call(atomic.app, 'POST', '/api/admin/bootstrap/password', {
    token: atomicToken, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.notEqual(failed.status, 200);
  assert.equal(JSON.stringify(failed.json).includes('replacement-passphrase'), false);
  assert.equal(atomic.db.get('SELECT must_change_password AS flag FROM admin_profiles').flag, 1);
  assert.equal(atomic.db.get('SELECT revoked FROM local_auth_sessions').revoked, 0);
  assert.equal(JSON.stringify(atomic.db.all('SELECT * FROM admin_profiles')).includes('replacement-passphrase'), false);
});

test('bootstrap sessions expire, follow one order, and close after enrollment', async () => {
  const ctx = context({
    mfa: {async verify() { return {verified: true, seedStored: false, remoteAccountChanged: false}; }},
    recovery: {async confirm() { return {confirmed: true, codesStored: false, remoteAccountChanged: false}; }}
  });
  const profileId = await createAdminProfile(ctx.db, ctx.env, {
    subject: 'synthetic-boot', alias: 'boot.admin', role: 'superadmin', status: 'bootstrap_local', mustChangePassword: true, now
  });
  const token = await issueSession(ctx.db, {
    actorType: 'admin', subject: 'synthetic-boot', profileId, role: 'superadmin',
    assurance: 'aal1_password', purpose: 'bootstrap_password', authTime: now, now
  });
  const early = await call(ctx.app, 'POST', '/api/admin/bootstrap/mfa', {token, body: {}});
  assert.equal(early.status, 409);
  assert.equal(early.json.code, 'bootstrap_step');
  const changed = await call(ctx.app, 'POST', '/api/admin/bootstrap/password', {
    token, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.equal(changed.status, 200);
  assert.equal(changed.json.remoteAccountCreated, false);
  assert.equal(JSON.stringify(changed.json).includes('replacement-passphrase'), false);
  const replay = await call(ctx.app, 'POST', '/api/admin/bootstrap/password', {
    token, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.equal(replay.status, 401);
  const mfa = await call(ctx.app, 'POST', '/api/admin/bootstrap/mfa', {token: changed.json.session, body: {}});
  assert.equal(mfa.status, 200);
  const recovery = await call(ctx.app, 'POST', '/api/admin/bootstrap/recovery', {token: mfa.json.session, body: {}});
  assert.equal(recovery.status, 200);
  const notice = await call(ctx.app, 'POST', '/api/admin/bootstrap/acknowledge', {token: recovery.json.session, body: {}});
  assert.equal(notice.status, 200);
  assert.equal(notice.json.closed, true);
  const closed = await call(ctx.app, 'POST', '/api/admin/bootstrap/password', {
    token: notice.json.session, body: {nextPassword: 'replacement-passphrase'}
  });
  assert.equal(closed.status, 409);
  assert.equal(closed.json.code, 'bootstrap_closed');
  const applications = await call(ctx.app, 'GET', '/api/admin/applications', {token: notice.json.session});
  assert.equal(applications.status, 200);
  ctx.db.run(`UPDATE local_auth_sessions SET auth_time = '2026-11-26T13:00:00.000Z', expires_at = '2026-11-27T00:00:00.000Z', idle_expires_at = '2026-11-27T00:00:00.000Z'
    WHERE revoked = 0`);
  const future = await call(ctx.app, 'GET', '/api/admin/applications', {token: notice.json.session});
  assert.equal(future.status, 401);
});

test('privileged requests use the current binding and auditors cannot assign work', async () => {
  const ctx = context();
  await readyAdmin(ctx, 'superadmin', 'synthetic-holder');
  const stale = await readyAdmin(ctx, 'superadmin', 'synthetic-stale');
  ctx.db.run(`UPDATE admin_role_bindings SET role = 'skills_reviewer' WHERE profile_id = ?`, [stale.profileId]);
  ctx.db.run(`UPDATE local_auth_sessions SET role = 'superadmin' WHERE profile_id = ?`, [stale.profileId]);
  const decision = await call(ctx.app, 'POST', '/api/admin/applications/missing/decision', {
    token: stale.token, body: {to: 'rejected', reasonCode: 'human_review', expectedVersion: 1}
  });
  assert.equal(decision.status, 403);
  const removed = await readyAdmin(ctx, 'superadmin', 'synthetic-removed');
  ctx.db.run('DELETE FROM admin_role_bindings WHERE profile_id = ?', [removed.profileId]);
  const gone = await call(ctx.app, 'GET', '/api/admin/applications', {token: removed.token});
  assert.equal(gone.status, 403);
  await assert.rejects(() => issueSession(ctx.db, {
    actorType: 'admin', subject: 'synthetic-holder', profileId: ctx.db.get("SELECT id FROM admin_profiles WHERE provider_subject = 'synthetic-holder'").id,
    role: 'root', assurance: 'aal2_totp', purpose: 'admin_access', authTime: now, now
  }), (error) => error.code === 'forbidden');
  await assert.rejects(() => issueSession(ctx.db, {
    actorType: 'admin', subject: 'not-the-holder', profileId: ctx.db.get("SELECT id FROM admin_profiles WHERE provider_subject = 'synthetic-holder'").id,
    role: 'superadmin', assurance: 'aal2_totp', purpose: 'admin_access', authTime: now, now
  }), (error) => error.code === 'subject_profile_mismatch');
  const auditor = await readyAdmin(ctx, 'read_only_auditor', 'synthetic-auditor');
  const denied = await call(ctx.app, 'POST', '/api/admin/assignments', {token: auditor.token, body: {teamId: 'missing'}});
  assert.equal(denied.status, 403);
  const manager = await readyAdmin(ctx, 'project_manager', 'synthetic-manager');
  const {createSandboxTeam} = await import('../src/work.js');
  const teamId = createSandboxTeam(ctx.db, {packageId: 'pkg_pending', name: 'Sandbox'});
  const blocked = await call(ctx.app, 'POST', '/api/admin/assignments', {token: manager.token, body: {teamId, taskId: 'task_pending'}});
  assert.equal(blocked.status, 409);
  assert.equal(blocked.json.accessGranted, false);
  assert.equal(blocked.json.code, 'productive_work_gate');
});

test('local system routes advance only the verified-email and notices steps', async () => {
  const ctx = context({env: {LOCAL_SYNTHETIC_DEMO: 'yes'}});
  const opened = await call(ctx.app, 'POST', '/api/local/synthetic-application', {
    body: {email: 'synthetic+local-demo@example.test', confirmSynthetic: true, adultConfirmed: true, consents: ['privacy_notice', 'application_processing']}
  });
  const proof = {'x-local-system-proof': ctx.env.LOCAL_SYSTEM_PROOF};
  const hidden = await call(ctx.app, 'POST', '/api/local/system/email-verified', {
    token: opened.json.session, body: {applicationId: opened.json.applicationId, expectedVersion: 1}
  });
  assert.equal(hidden.status, 404);
  const email = await call(ctx.app, 'POST', '/api/local/system/email-verified', {
    headers: proof, body: {applicationId: opened.json.applicationId, expectedVersion: 1, to: 'approved'}
  });
  assert.equal(email.status, 409);
  const verified = await call(ctx.app, 'POST', '/api/local/system/email-verified', {
    headers: {...proof, 'idempotency-key': 'systememail1'},
    body: {applicationId: opened.json.applicationId, expectedVersion: 1}
  });
  assert.equal(verified.status, 200);
  assert.equal(verified.json.state, 'email_verified');
  const replay = await call(ctx.app, 'POST', '/api/local/system/email-verified', {
    headers: {...proof, 'idempotency-key': 'systememail1'},
    body: {applicationId: opened.json.applicationId, expectedVersion: 1}
  });
  assert.equal(replay.status, 200);
  assert.equal(ctx.db.get("SELECT COUNT(*) AS n FROM application_state_events WHERE next_state = 'email_verified'").n, 1);
  const notices = await call(ctx.app, 'POST', '/api/local/system/notices-presented', {
    headers: proof, body: {applicationId: opened.json.applicationId, expectedVersion: verified.json.version}
  });
  assert.equal(notices.status, 200);
  const consents = await call(ctx.app, 'POST', '/api/applicant/consents', {
    token: opened.json.session, body: {consents: ['privacy_notice', 'application_processing']}
  });
  assert.equal(consents.status, 200);
  const identity = await call(ctx.app, 'POST', '/api/applicant/identity/sessions', {token: opened.json.session, body: {}});
  assert.equal(identity.status, 201);
  assert.equal(identity.json.label, 'SYNTHETIC / NOT A REAL VERIFICATION');
  assert.equal(ctx.db.get('SELECT state FROM applications').state, 'identity_pending');
});

test('transition writes and idempotency roll back together', async () => {
  const ctx = context();
  const applicant = await issueSyntheticApplicant(ctx.db, ctx.env, 'synthetic+race@example.test', () => now);
  const application = await createDraft(ctx.db, ctx.env, {applicantId: applicant.applicantId, now});
  const results = await Promise.allSettled([
    transition(ctx.db, {applicationId: application.id, to: 'email_verified', expectedVersion: 1, actorRole: 'system', actorId: 'system', reasonCode: 'email_verified', now, correlationId: 'cor_a', idempotencyKey: 'race-a'}),
    transition(ctx.db, {applicationId: application.id, to: 'email_verified', expectedVersion: 1, actorRole: 'system', actorId: 'system', reasonCode: 'email_verified', now, correlationId: 'cor_b', idempotencyKey: 'race-b'})
  ]);
  assert.equal(results.filter((item) => item.status === 'fulfilled').length, 1);
  assert.equal(ctx.db.get('SELECT COUNT(*) AS n FROM application_state_events').n, 1);
  assert.equal(ctx.db.get('SELECT version FROM applications').version, 2);
  ctx.db.exec(`CREATE TRIGGER fail_state BEFORE UPDATE OF state ON applications BEGIN SELECT RAISE(ABORT, 'forced_state_failure'); END`);
  await assert.rejects(() => transition(ctx.db, {
    applicationId: application.id, to: 'notices_presented', expectedVersion: 2, actorRole: 'system', actorId: 'system',
    reasonCode: 'notices_presented', now, correlationId: 'cor_c', idempotencyKey: 'race-c'
  }));
  assert.equal(ctx.db.get("SELECT COUNT(*) AS n FROM application_state_events WHERE next_state = 'notices_presented'").n, 0);
  assert.equal(ctx.db.get('SELECT state FROM applications').state, 'email_verified');
});

test('request bodies are rejected at the declared limit before the rest is read', async () => {
  assert.equal(declaredBodyTooLarge('999999', 100), true);
  assert.equal(declaredBodyTooLarge('', 100), false);
  let started = false;
  const early = {
    headers: new Headers({'content-length': '999999'}),
    body: (async function* body() { started = true; yield new Uint8Array([1]); })()
  };
  await assert.rejects(() => readBodyLimited(early, 100), (error) => error.code === 'too_large');
  assert.equal(started, false);
  let chunks = 0;
  await assert.rejects(() => collectLimited((async function* source() {
    chunks += 1;
    yield new Uint8Array(80);
    chunks += 1;
    yield new Uint8Array(80);
    chunks += 1;
    yield new Uint8Array(80);
  })(), 100), (error) => error.code === 'too_large');
  assert.equal(chunks, 2);
  const {app} = context({env: {LOCAL_SYNTHETIC_DEMO: 'yes'}});
  let pulls = 0;
  const stream = new ReadableStream({
    pull(controller) {
      pulls += 1;
      controller.enqueue(new Uint8Array(200 * 1024));
      if (pulls >= 6) controller.close();
    }
  });
  const response = await app.fetch(new Request('http://127.0.0.1:8787/api/local/synthetic-application', {
    method: 'POST',
    duplex: 'half',
    headers: {
      'content-type': 'application/json',
      origin: 'http://127.0.0.1:8787',
      'x-requested-by': 'nyahsark-contribute'
    },
    body: stream
  }));
  assert.equal(response.status, 413);
  assert.ok(pulls < 6);
});

test('missing bootstrap input exits nonzero', () => {
  assert.equal(bootstrapCommandPlan({email: ''}).exitCode, 2);
  assert.equal(bootstrapCommandPlan({environment: 'production', email: 'synthetic+mark@example.test'}).exitCode, 2);
  const script = fileURLToPath(new URL('../scripts/bootstrap-superadmin.mjs', import.meta.url));
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const missing = spawnSync(process.execPath, [script], {
    cwd: root,
    env: {...process.env, TARGET_ENVIRONMENT: 'local', MARK_SUPERADMIN_EMAIL: '', ALLOW_PRODUCTION_ACCOUNT_PROVISIONING: 'false'},
    encoding: 'utf8'
  });
  assert.equal(missing.status, 2);
  assert.equal(JSON.parse(missing.stdout).reason, 'login_identifier_missing');
  const production = spawnSync(process.execPath, [script], {
    cwd: root,
    env: {...process.env, TARGET_ENVIRONMENT: 'production', MARK_SUPERADMIN_EMAIL: '', ALLOW_PRODUCTION_ACCOUNT_PROVISIONING: 'false'},
    encoding: 'utf8'
  });
  assert.equal(production.status, 2);
  assert.equal(JSON.parse(production.stdout).reason, 'production_provisioning_disabled');
  assert.equal(production.stdout.includes('temporaryPassword":"'), false);
});
