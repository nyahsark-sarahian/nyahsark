import {createHash, randomBytes} from 'node:crypto';
import {AAL2_PERMISSIONS, ABSOLUTE_SESSION_SECONDS, IDLE_SESSION_SECONDS, PERMISSIONS, RECENT_AUTH_SECONDS} from './constants.js';

function fail(code, status) {
  return Object.assign(new Error(code), {code, status});
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function issueSession(sqlite, {userId, assurance, now}) {
  const user = sqlite.prepare('SELECT * FROM users WHERE id=?').get(userId);
  if (!user || user.status !== 'synthetic') throw fail('forbidden', 403);
  if (assurance !== 'aal1' && assurance !== 'aal2') throw fail('invalid_assurance', 400);
  const mfa = sqlite.prepare('SELECT totp_enrolled FROM mfa_status WHERE user_id=?').get(userId);
  if (assurance === 'aal2' && mfa?.totp_enrolled !== 1) throw fail('mfa_required', 403);
  const token = randomBytes(32).toString('hex');
  const id = `ses_${randomBytes(8).toString('hex')}`;
  sqlite.prepare(`INSERT INTO sessions(id, token_hash, user_id, assurance, auth_time, expires_at, last_seen_at, revoked, synthetic, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1, ?)`).run(id, hashToken(token), userId, assurance, now, now + ABSOLUTE_SESSION_SECONDS, now, now);
  return {id, token, userId, assurance};
}

export function readSession(sqlite, token, now) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw fail('unauthorized', 401);
  const row = sqlite.prepare('SELECT * FROM sessions WHERE token_hash=?').get(hashToken(token));
  if (!row || row.revoked !== 0 || row.synthetic !== 1 || row.auth_time > now || row.expires_at <= now) throw fail('unauthorized', 401);
  if (now - row.last_seen_at > IDLE_SESSION_SECONDS) throw fail('unauthorized', 401);
  sqlite.prepare('UPDATE sessions SET last_seen_at=? WHERE id=? AND revoked=0').run(now, row.id);
  const user = sqlite.prepare('SELECT status FROM users WHERE id=?').get(row.user_id);
  if (!user || user.status !== 'synthetic') throw fail('unauthorized', 401);
  const roles = sqlite.prepare('SELECT role FROM role_grants WHERE user_id=? ORDER BY role').all(row.user_id).map((item) => item.role);
  return {
    id: row.id,
    userId: row.user_id,
    assurance: row.assurance,
    authTime: row.auth_time,
    roles,
    recent: now - row.auth_time <= RECENT_AUTH_SECONDS && now >= row.auth_time
  };
}

export function assertPermission(session, permission) {
  const allowed = PERMISSIONS[permission];
  if (!session || !allowed || !allowed.some((role) => session.roles.includes(role))) throw fail('forbidden', 403);
  if (AAL2_PERMISSIONS.has(permission)) {
    if (session.assurance !== 'aal2') throw fail('aal2_required', 403);
    if (!session.recent) throw fail('recent_auth_required', 403);
  }
}

export function revokeUserSessions(sqlite, userId) {
  sqlite.prepare('UPDATE sessions SET revoked=1 WHERE user_id=? AND revoked=0').run(userId);
}
