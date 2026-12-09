import {opaqueId, randomBytes, base64Url} from './bytes.js';
import {SWITCHES, SYNTHETIC_EMAIL} from './constants.js';
import {HttpError} from './errors.js';
import {blindIndex} from './seal.js';

export function bootstrapCommandPlan({environment = '', allowProduction = false, email = ''} = {}) {
  const base = {
    loginType: 'email',
    displayAlias: 'mark.grishaj',
    temporaryPasswordGenerated: false,
    remoteAccountCreated: false,
    passwordAbsentFromReport: true
  };
  if (environment === 'production' || allowProduction === true || allowProduction === 'true') {
    return {exitCode: 2, report: {status: 'blocked', reason: 'production_provisioning_disabled', ...base}};
  }
  if (!email) return {exitCode: 2, report: {status: 'blocked', reason: 'login_identifier_missing', ...base}};
  return {exitCode: null, report: null};
}

export function generateTemporaryPassword() {
  return base64Url(randomBytes(24));
}

export function assertPasswordCandidate(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'invalid_request');
  const bytes = new TextEncoder().encode(value);
  if (bytes.byteLength < 12 || bytes.byteLength > 72) throw new HttpError(400, 'invalid_request');
}

export async function prepareSuperadminBootstrap(db, env, options) {
  if (SWITCHES.ALLOW_PRODUCTION_ACCOUNT_PROVISIONING || options.environment === 'production') {
    return redacted({status: 'blocked', reason: 'production_provisioning_disabled'});
  }
  if (env?.ALLOW_PRODUCTION_ACCOUNT_PROVISIONING === true || env?.ALLOW_PRODUCTION_ACCOUNT_PROVISIONING === 'true') {
    return redacted({status: 'blocked', reason: 'switch_conflict'});
  }
  if (options.environment !== 'local') return redacted({status: 'blocked', reason: 'environment_not_approved'});
  const email = options.email;
  if (!email) return redacted({status: 'blocked', reason: 'login_identifier_missing'});
  if (!SYNTHETIC_EMAIL.test(email) && options.allowNonsyntheticLocalHandoff !== true) {
    return redacted({status: 'blocked', reason: 'real_identifier_requires_explicit_local_handoff'});
  }
  const index = await blindIndex(env, 'admin_profiles', email);
  const existing = db.get('SELECT * FROM admin_profiles WHERE email_blind_index = ? OR display_alias = ?', [index, 'mark.grishaj']);
  if (existing && existing.must_change_password === 0) {
    db.run('INSERT INTO superadmin_bootstrap_events(id, profile_id, environment, outcome, created_at, handoff_ref, secret_material_recorded) VALUES (?, ?, ?, ?, ?, NULL, 0)', [
      opaqueId('boot'), existing.id, 'local', 'refused_established_account', options.now
    ]);
    return redacted({status: 'blocked', reason: 'established_account', temporaryPasswordGenerated: false});
  }
  if (existing && existing.must_change_password === 1) {
    return redacted({
      status: 'prepared_locally',
      reason: 'already_prepared',
      temporaryPasswordGenerated: false,
      displayAlias: 'mark.grishaj',
      loginType: 'email'
    });
  }
  const password = options.generate ? options.generate() : generateTemporaryPassword();
  assertPasswordCandidate(password);
  const profileId = opaqueId('adm');
  const subject = options.providerSubject || `synthetic-mark-${profileId}`;
  db.run(`INSERT INTO admin_profiles(
    id, provider_subject, display_alias, login_type, email_blind_index, must_change_password,
    mfa_confirmed, recovery_confirmed, security_notice_ack, status, created_at, updated_at
  ) VALUES (?, ?, 'mark.grishaj', 'email', ?, 1, 0, 0, 0, 'bootstrap_local', ?, ?)`, [
    profileId, subject, index, options.now, options.now
  ]);
  db.run('INSERT INTO admin_role_bindings(id, profile_id, role, project_scope, created_at) VALUES (?, ?, ?, ?, ?)', [
    opaqueId('rol'), profileId, 'superadmin', '', options.now
  ]);
  const handoffId = opaqueId('hof');
  await options.store.put(handoffId, {
    loginType: 'email',
    loginIdentifier: email,
    displayAlias: 'mark.grishaj',
    temporaryPassword: password,
    environment: 'local',
    expiresAt: new Date(Date.parse(options.now) + 15 * 60 * 1000).toISOString(),
    firstLoginPath: '/contribute/admin',
    createdAt: options.now
  });
  db.run('INSERT INTO superadmin_bootstrap_events(id, profile_id, environment, outcome, created_at, handoff_ref, secret_material_recorded) VALUES (?, ?, ?, ?, ?, ?, 0)', [
    opaqueId('boot'), profileId, 'local', 'prepared_locally', options.now, handoffId
  ]);
  return redacted({
    status: 'prepared_locally',
    loginType: 'email',
    displayAlias: 'mark.grishaj',
    temporaryPasswordGenerated: true,
    handoffLocation: options.store.location,
    handoffAcknowledged: false,
    profileId,
    handoffId
  });
}

function redacted(report) {
  return {
    status: report.status,
    reason: report.reason || null,
    loginType: report.loginType || 'email',
    displayAlias: report.displayAlias || 'mark.grishaj',
    temporaryPasswordGenerated: Boolean(report.temporaryPasswordGenerated),
    handoffLocation: report.handoffLocation || null,
    handoffAcknowledged: Boolean(report.handoffAcknowledged),
    forcedPasswordChangeVerified: false,
    mfaVerified: false,
    preChangePrivilegeDenied: true,
    sessionsRevokedAfterChange: false,
    passwordAbsentFromReport: true,
    remoteAccountCreated: false,
    handoffId: report.handoffId || null,
    profileId: report.profileId || null
  };
}

export function acknowledgeHandoff(store, handoffId) {
  store.delete(handoffId);
  return {handoffAcknowledged: true, retainedSecret: store.has(handoffId)};
}
