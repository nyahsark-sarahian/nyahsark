const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const SUBJECT = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeText(value) {
  if (typeof value !== 'string') return '';
  try { return value.normalize('NFKC').trim(); } catch { return ''; }
}

export function normalizeAdminEmail(value) {
  const email = normalizeText(value).toLowerCase();
  if (!email || email.includes(' ') || !EMAIL.test(email)) return null;
  return email;
}

export function recoveryEmail(value) {
  return normalizeAdminEmail(value);
}

export function approvedAdminSubjects(env = {}) {
  const listed = String(env.ADMIN_APPROVED_SUBJECTS || '')
    .split(/[,\s]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => SUBJECT.test(item));
  if (listed.length) return Object.freeze([...new Set(listed)]);
  const fallback = normalizeText(env.SARAH_AUTH_SUB).toLowerCase();
  return SUBJECT.test(fallback) ? Object.freeze([fallback]) : Object.freeze([]);
}

export function authorizeAdminSession(claims, env = {}, {privilege = 'read'} = {}) {
  const subjects = approvedAdminSubjects(env);
  const subject = String(claims?.sub || '').toLowerCase();
  if (!subject || !subjects.includes(subject)) return {ok: false, reason: 'subject'};
  if (!['aal1', 'aal2'].includes(claims?.aal)) return {ok: false, reason: 'aal'};
  if (privilege === 'write' && claims.aal !== 'aal2') return {ok: false, reason: 'step-up'};
  return {ok: true, subject: claims.sub, aal: claims.aal, privilege};
}

export function superadminBootstrapPlan(env = {}, input = {}) {
  const secret = env.MEMBER_BOOTSTRAP_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    return {ok: false, reason: 'bootstrap-secret', liveCutover: false};
  }
  const hardcoded = ['username', 'password', 'subject', 'secret', 'email']
    .filter((key) => typeof input[key] === 'string' && input[key].trim());
  if (hardcoded.length) {
    return {ok: false, reason: 'hardcoded-identity', liveCutover: false};
  }
  return {
    ok: true,
    provider: 'MANAGED_IDP_PREFERRED',
    localVerifier: 'ARGON2ID',
    role: 'OWNER_SUPERADMIN',
    secretEnv: 'MEMBER_BOOTSTRAP_SECRET',
    sessionEnv: 'MEMBER_SESSION_PEPPER',
    mustChangePassword: true,
    productionAccountCreation: 'OWNER_GATED',
    liveCutover: false,
    rbacReplacesSingleSubject: false
  };
}
