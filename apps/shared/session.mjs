import {newRequestId} from './ids.mjs';

export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    }
  };
}

function keyFor(appId) {
  return `nyahsark.native.session.v1.${appId}`;
}

function cleanName(value) {
  const text = typeof value === 'string' ? value.normalize('NFKC').trim().replace(/\s+/g, ' ') : '';
  if (!text || Array.from(text).length > 80) return '';
  return text;
}

export function createLocalSession({
  appId,
  storage = memoryStorage(),
  now = () => Date.now(),
  ttlMs = SESSION_TTL_MS
} = {}) {
  if (!appId) throw new Error('App id is required');
  const key = keyFor(appId);
  const ttl = Number(ttlMs);
  const lifetime = Number.isFinite(ttl) && ttl > 0 ? ttl : SESSION_TTL_MS;

  function read() {
    const raw = storage.getItem(key);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.stub !== true || parsed.app_id !== appId) return null;
      const expiresAt = Number(parsed.expires_at);
      if (!Number.isFinite(expiresAt) || expiresAt <= now()) {
        storage.removeItem(key);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  return {
    appId,
    getSession() {
      return read();
    },
    signIn({displayName} = {}) {
      const name = cleanName(displayName);
      if (!name) {
        const error = new Error('Enter a display name to use this local session stub.');
        error.status = 400;
        throw error;
      }
      const signedInAt = now();
      const session = {
        app_id: appId,
        subject: `local-${appId}-${newRequestId('sub').slice(-20)}`,
        display_name: name,
        stub: true,
        identity_worker: false,
        website_auth: false,
        charged: false,
        live_email: false,
        faith_scope: 'CATHOLIC',
        signed_in_at: signedInAt,
        expires_at: signedInAt + lifetime,
        expired: false
      };
      storage.setItem(key, JSON.stringify(session));
      return session;
    },
    signOut() {
      storage.removeItem(key);
      return null;
    }
  };
}
