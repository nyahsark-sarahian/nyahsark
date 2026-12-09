import {opaqueId, sha256Hex} from './bytes.js';
import {DEMO_EMAIL, PURPOSE_ASSURANCE, RECENT_AUTH_MS, ROLES, SESSION_LIMITS, SWITCHES, SYNTHETIC_EMAIL} from './constants.js';
import {HttpError} from './errors.js';
import {blindIndex, seal} from './seal.js';

function defaultPurpose(actorType) {
  if (actorType === 'applicant') return 'applicant_access';
  if (actorType === 'team') return 'team_access';
  if (actorType === 'reference') return 'reference_access';
  if (actorType === 'admin') return 'admin_access';
  throw new HttpError(400, 'invalid_request');
}

export async function issueSyntheticApplicant(db, env, email, now) {
  if (SWITCHES.EXECUTION_MODE !== 'LOCAL_BUILD_AND_TEST_ONLY') throw new HttpError(403, 'forbidden');
  if (SWITCHES.ALLOW_PUBLIC_REGISTRATION || SWITCHES.ALLOW_REAL_APPLICANT_PII) throw new HttpError(403, 'forbidden');
  if (!SYNTHETIC_EMAIL.test(email)) throw new HttpError(400, 'invalid_request');
  const createdAt = now();
  const applicantId = opaqueId('apl');
  const subject = `synthetic-applicant-${applicantId}`;
  const contactId = opaqueId('ctc');
  const envelope = await seal(env, 'applicant_contacts', contactId, 'email', {email});
  const index = await blindIndex(env, 'applicant_contacts', email);
  db.run('INSERT INTO applicants(id, provider_subject, status, created_at) VALUES (?, ?, ?, ?)', [applicantId, subject, 'synthetic_local', createdAt]);
  db.run('INSERT INTO applicant_contacts(id, applicant_id, email_envelope, email_blind_index, created_at) VALUES (?, ?, ?, ?, ?)', [
    contactId, applicantId, JSON.stringify(envelope), index, createdAt
  ]);
  const token = await issueSession(db, {
    actorType: 'applicant',
    subject,
    applicantId,
    role: 'applicant',
    assurance: 'email_session',
    purpose: 'applicant_access',
    authTime: createdAt,
    now: createdAt
  });
  return {applicantId, subject, token, email};
}

export async function issueSession(db, spec) {
  const purpose = spec.purpose || defaultPurpose(spec.actorType);
  const limits = SESSION_LIMITS[purpose];
  if (!limits) throw new HttpError(403, 'forbidden');
  if (!ROLES.includes(spec.role)) throw new HttpError(403, 'forbidden');
  if (PURPOSE_ASSURANCE[purpose] !== spec.assurance) throw new HttpError(403, 'forbidden');
  const nowMs = Date.parse(spec.now);
  const authMs = Date.parse(spec.authTime);
  if (!Number.isFinite(nowMs) || !Number.isFinite(authMs) || authMs > nowMs) throw new HttpError(400, 'invalid_request');
  if (nowMs >= authMs + limits.absoluteMs) throw new HttpError(401, 'unauthorized');
  if (spec.actorType === 'admin') assertAdminIssue(db, spec, purpose);
  if (spec.actorType === 'applicant') assertApplicantIssue(db, spec);
  if (spec.actorType === 'team') assertTeamIssue(db, spec);
  const raw = opaqueId('tok');
  const tokenHash = await sha256Hex(raw);
  const expiresAt = new Date(authMs + limits.absoluteMs).toISOString();
  const idleAt = new Date(Math.min(authMs + limits.absoluteMs, nowMs + limits.idleMs)).toISOString();
  db.run(`INSERT INTO local_auth_sessions(
    id, token_hash, actor_type, subject, profile_id, applicant_id, team_id, role, assurance, auth_time,
    purpose, expires_at, idle_expires_at, last_seen_at, single_use, use_count, revoked, synthetic, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, ?)`, [
    opaqueId('ses'), tokenHash, spec.actorType, spec.subject, spec.profileId || null, spec.applicantId || null,
    spec.teamId || null, spec.role, spec.assurance, spec.authTime, purpose, expiresAt, idleAt, spec.now,
    limits.singleUse ? 1 : 0, spec.now
  ]);
  return raw;
}

function assertAdminIssue(db, spec, purpose) {
  if (!spec.profileId) throw new HttpError(403, 'subject_profile_mismatch');
  const profile = db.get('SELECT * FROM admin_profiles WHERE id = ?', [spec.profileId]);
  if (!profile || profile.provider_subject !== spec.subject || profile.status === 'disabled') {
    throw new HttpError(403, 'subject_profile_mismatch');
  }
  const bindings = db.all('SELECT role FROM admin_role_bindings WHERE profile_id = ?', [spec.profileId]);
  if (bindings.length !== 1 || bindings[0].role !== spec.role) throw new HttpError(403, 'forbidden');
  if (purpose.startsWith('bootstrap_') && profile.bootstrap_closed === 1) throw new HttpError(409, 'bootstrap_closed');
  if (purpose === 'admin_access' && !privilegeReady(profile)) throw new HttpError(403, 'mfa_required');
  if (purpose === 'bootstrap_password' && profile.must_change_password !== 1) throw new HttpError(409, 'bootstrap_step');
  if (purpose === 'bootstrap_mfa' && (profile.must_change_password !== 0 || profile.mfa_confirmed !== 0)) throw new HttpError(409, 'bootstrap_step');
  if (purpose === 'bootstrap_recovery' && (profile.mfa_confirmed !== 1 || profile.recovery_confirmed !== 0)) throw new HttpError(409, 'bootstrap_step');
  if (purpose === 'bootstrap_notice' && (profile.recovery_confirmed !== 1 || profile.security_notice_ack !== 0)) throw new HttpError(409, 'bootstrap_step');
}

function assertApplicantIssue(db, spec) {
  if (spec.role !== 'applicant' || !spec.applicantId) throw new HttpError(403, 'forbidden');
  const applicant = db.get('SELECT provider_subject FROM applicants WHERE id = ?', [spec.applicantId]);
  if (!applicant || applicant.provider_subject !== spec.subject) throw new HttpError(403, 'subject_profile_mismatch');
}

function assertTeamIssue(db, spec) {
  const member = db.get(`SELECT role FROM team_memberships
    WHERE team_id = ? AND provider_subject = ? AND status = 'sandbox_nonproductive'`, [spec.teamId, spec.subject]);
  if (!member || member.role !== spec.role) throw new HttpError(403, 'subject_profile_mismatch');
}

export async function readSession(db, token, nowIso) {
  if (!token) throw new HttpError(401, 'unauthorized');
  const tokenHash = await sha256Hex(token);
  const session = db.get('SELECT * FROM local_auth_sessions WHERE token_hash = ?', [tokenHash]);
  if (!session || session.revoked || session.synthetic !== 1) throw new HttpError(401, 'unauthorized');
  const limits = SESSION_LIMITS[session.purpose];
  const nowMs = Date.parse(nowIso);
  const authMs = Date.parse(session.auth_time);
  const expiresMs = Date.parse(session.expires_at);
  const idleMs = Date.parse(session.idle_expires_at);
  if (!limits || ![nowMs, authMs, expiresMs, idleMs].every(Number.isFinite)) throw new HttpError(401, 'unauthorized');
  if (authMs > nowMs || nowMs >= expiresMs || nowMs >= idleMs) throw new HttpError(401, 'unauthorized');
  if (session.single_use === 1 && session.use_count > 0) throw new HttpError(401, 'unauthorized');
  const age = nowMs - authMs;
  session.recent = age >= 0 && age <= RECENT_AUTH_MS;
  const nextIdle = Math.min(expiresMs, nowMs + limits.idleMs);
  db.run('UPDATE local_auth_sessions SET last_seen_at = ?, idle_expires_at = ? WHERE id = ? AND revoked = 0', [
    nowIso, new Date(nextIdle).toISOString(), session.id
  ]);
  return session;
}

export function bindSessionAuthority(db, session) {
  if (session.actor_type === 'admin') {
    const profile = db.get('SELECT provider_subject, status FROM admin_profiles WHERE id = ?', [session.profile_id]);
    if (!profile || profile.provider_subject !== session.subject || profile.status === 'disabled') {
      throw new HttpError(401, 'unauthorized');
    }
    const bindings = db.all('SELECT role FROM admin_role_bindings WHERE profile_id = ?', [session.profile_id]);
    if (bindings.length !== 1 || !ROLES.includes(bindings[0].role)) throw new HttpError(403, 'forbidden');
    session.role = bindings[0].role;
    return session;
  }
  if (session.actor_type === 'applicant') {
    const applicant = db.get('SELECT provider_subject FROM applicants WHERE id = ?', [session.applicant_id]);
    if (!applicant || applicant.provider_subject !== session.subject) throw new HttpError(401, 'unauthorized');
    session.role = 'applicant';
    return session;
  }
  if (session.actor_type === 'team') {
    const member = db.get(`SELECT role FROM team_memberships
      WHERE team_id = ? AND provider_subject = ? AND status = 'sandbox_nonproductive'`, [session.team_id, session.subject]);
    if (!member || !ROLES.includes(member.role)) throw new HttpError(403, 'forbidden');
    session.role = member.role;
    return session;
  }
  throw new HttpError(401, 'unauthorized');
}

export function assertBootstrapOpen(session, profile, purpose) {
  if (!profile || profile.status === 'disabled' || profile.bootstrap_closed === 1) throw new HttpError(409, 'bootstrap_closed');
  if (session.actor_type !== 'admin' || session.purpose !== purpose) throw new HttpError(409, 'bootstrap_step');
  if (session.single_use !== 1 || session.use_count > 0) throw new HttpError(401, 'unauthorized');
}

export function revokeProfileSessions(db, profileId) {
  db.run('UPDATE local_auth_sessions SET revoked = 1 WHERE profile_id = ?', [profileId]);
}

export async function createAdminProfile(db, env, spec) {
  const id = spec.id || opaqueId('adm');
  const index = spec.email ? await blindIndex(env, 'admin_profiles', spec.email) : null;
  const closed = spec.mustChangePassword || !spec.mfa || !spec.recovery || !spec.notice ? 0 : 1;
  db.run(`INSERT INTO admin_profiles(
    id, provider_subject, display_alias, login_type, email_blind_index, must_change_password,
    mfa_confirmed, recovery_confirmed, security_notice_ack, bootstrap_closed, status, created_at, updated_at
  ) VALUES (?, ?, ?, 'email', ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    id, spec.subject, spec.alias, index, spec.mustChangePassword ? 1 : 0,
    spec.mfa ? 1 : 0, spec.recovery ? 1 : 0, spec.notice ? 1 : 0, closed, spec.status, spec.now, spec.now
  ]);
  db.run('INSERT INTO admin_role_bindings(id, profile_id, role, project_scope, created_at) VALUES (?, ?, ?, ?, ?)', [
    opaqueId('rol'), id, spec.role, spec.projectScope || '', spec.now
  ]);
  return id;
}

export function privilegeReady(profile) {
  return profile && profile.must_change_password === 0 && profile.mfa_confirmed === 1 &&
    profile.recovery_confirmed === 1 && profile.security_notice_ack === 1 && profile.status !== 'disabled';
}

export function assertDemoEmail(email) {
  if (email !== DEMO_EMAIL) throw new HttpError(403, 'registration_closed');
}
