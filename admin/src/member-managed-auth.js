const SUPABASE_PROJECT_HOST = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.supabase\.co$/i;
const PUBLISHABLE_KEY = /^sb_publishable_[A-Za-z0-9_-]{16,512}$/;
const JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SESSION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const KEY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const ALGORITHMS = new Set(['ES256', 'RS256', 'HS256']);
const MAX_TOKEN_BYTES = 8_192;
const MAX_HEADER_BYTES = 2_048;
const MAX_PAYLOAD_BYTES = 6_144;
const MAX_USER_RESPONSE_BYTES = 64 * 1_024;
const MAX_TOKEN_LIFETIME_SECONDS = 60 * 60;
const DEFAULT_TIMEOUT_MS = 5_000;

function configurationError(message) {
  const error = new Error(message);
  error.code = 'MEMBER_MANAGED_AUTH_CONFIGURATION_INVALID';
  error.status = 503;
  return error;
}

function authenticationRejected() {
  const error = new Error('Managed member authentication rejected');
  error.code = 'MEMBER_MANAGED_AUTH_REJECTED';
  error.status = 401;
  return error;
}

function exactProjectOrigin(value) {
  let url;
  try { url = new URL(String(value || '').trim()); }
  catch { throw configurationError('Managed member project URL is invalid'); }
  if (
    url.protocol !== 'https:'
    || !SUPABASE_PROJECT_HOST.test(url.hostname)
    || url.pathname !== '/'
    || url.username
    || url.password
    || url.search
    || url.hash
    || url.port
  ) throw configurationError('Managed member project URL must be an exact Supabase HTTPS origin');
  return url.origin;
}

function resolveConfiguration(env) {
  const origin = exactProjectOrigin(env?.MEMBER_SUPABASE_URL);
  const publishableKey = typeof env?.MEMBER_SUPABASE_PUBLISHABLE_KEY === 'string'
    ? env.MEMBER_SUPABASE_PUBLISHABLE_KEY.trim()
    : '';
  if (!PUBLISHABLE_KEY.test(publishableKey)) {
    throw configurationError('Managed member publishable key is invalid');
  }
  const requiredAal = env?.MEMBER_AUTH_REQUIRED_AAL;
  if (requiredAal !== 'aal1' && requiredAal !== 'aal2') {
    throw configurationError('Managed member assurance policy is invalid');
  }
  return Object.freeze({
    origin,
    issuer: `${origin}/auth/v1`,
    publishableKey,
    requiredAal
  });
}

function configuredValues(env) {
  return [
    env?.MEMBER_SUPABASE_URL,
    env?.MEMBER_SUPABASE_PUBLISHABLE_KEY,
    env?.MEMBER_AUTH_REQUIRED_AAL
  ].filter((value) => value !== undefined && value !== null && String(value).trim() !== '');
}

export function managedMemberAuthReadiness(env) {
  const present = configuredValues(env).length;
  if (present === 0) {
    return Object.freeze({configured: false, state: 'disabled', reason: 'MEMBER_AUTH_NOT_CONFIGURED'});
  }
  if (present !== 3) {
    return Object.freeze({configured: false, state: 'invalid', reason: 'MEMBER_AUTH_CONFIGURATION_INCOMPLETE'});
  }
  try {
    const config = resolveConfiguration(env);
    return Object.freeze({
      configured: true,
      state: 'ready',
      issuer: config.issuer,
      audience: 'authenticated',
      requiredAal: config.requiredAal,
      verification: 'SUPABASE_AUTH_USER_NO_CACHE'
    });
  } catch {
    return Object.freeze({configured: false, state: 'invalid', reason: 'MEMBER_AUTH_CONFIGURATION_INVALID'});
  }
}

function decodeBase64Url(value, maximum) {
  if (
    typeof value !== 'string'
    || !value
    || value.length > maximum
    || value.length % 4 === 1
    || !/^[A-Za-z0-9_-]+$/.test(value)
  ) throw authenticationRejected();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (const character of value) {
    const index = alphabet.indexOf(character);
    if (index < 0) throw authenticationRejected();
    buffer = (buffer << 6) | index;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
      buffer &= bits ? (1 << bits) - 1 : 0;
    }
  }
  if (bits && buffer !== 0) throw authenticationRejected();
  try {
    return new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(bytes));
  } catch {
    throw authenticationRejected();
  }
}

function jsonSegment(value, maximum) {
  let parsed;
  try { parsed = JSON.parse(decodeBase64Url(value, maximum)); }
  catch (error) {
    if (error?.code === 'MEMBER_MANAGED_AUTH_REJECTED') throw error;
    throw authenticationRejected();
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw authenticationRejected();
  return parsed;
}

function verifiedToken(authorization, configuration, now) {
  const token = typeof authorization === 'string'
    ? authorization.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/)?.[1]
    : null;
  if (!token || token.length < 32 || token.length > MAX_TOKEN_BYTES || !JWT.test(token)) {
    throw authenticationRejected();
  }
  const [encodedHeader, encodedPayload] = token.split('.');
  const header = jsonSegment(encodedHeader, MAX_HEADER_BYTES);
  const claims = jsonSegment(encodedPayload, MAX_PAYLOAD_BYTES);
  if (
    header.typ !== 'JWT'
    || !ALGORITHMS.has(header.alg)
    || header.crit !== undefined
    || header.jku !== undefined
    || header.jwk !== undefined
    || header.x5u !== undefined
    || (header.kid !== undefined && (typeof header.kid !== 'string' || !KEY_ID.test(header.kid)))
    || ((header.alg === 'ES256' || header.alg === 'RS256') && !KEY_ID.test(header.kid || ''))
  ) throw authenticationRejected();
  const epochSeconds = Math.floor(now / 1_000);
  const audienceAccepted = claims.aud === 'authenticated'
    || (Array.isArray(claims.aud) && claims.aud.length === 1 && claims.aud[0] === 'authenticated');
  const assuranceAccepted = configuration.requiredAal === 'aal2'
    ? claims.aal === 'aal2'
    : claims.aal === 'aal1' || claims.aal === 'aal2';
  if (
    claims.iss !== configuration.issuer
    || !audienceAccepted
    || claims.role !== 'authenticated'
    || !SUBJECT.test(String(claims.sub || ''))
    || !SESSION_ID.test(String(claims.session_id || ''))
    || claims.is_anonymous === true
    || !assuranceAccepted
    || !Number.isSafeInteger(claims.iat)
    || !Number.isSafeInteger(claims.exp)
    || claims.iat > epochSeconds + 60
    || (claims.nbf !== undefined && (!Number.isSafeInteger(claims.nbf) || claims.nbf > epochSeconds + 60))
    || claims.exp <= epochSeconds
    || claims.exp <= claims.iat
    || claims.exp - epochSeconds > MAX_TOKEN_LIFETIME_SECONDS
    || claims.exp - claims.iat > MAX_TOKEN_LIFETIME_SECONDS
  ) throw authenticationRejected();
  return Object.freeze({token, subject: claims.sub, expiresAt: claims.exp});
}

function providerUser(payload) {
  const user = Object.hasOwn(payload, 'user') ? payload.user : payload;
  if (!user || typeof user !== 'object' || Array.isArray(user)) throw authenticationRejected();
  return user;
}

async function boundedJson(response) {
  const length = Number(response?.headers?.get?.('content-length'));
  if (Number.isFinite(length) && (length < 0 || length > MAX_USER_RESPONSE_BYTES)) {
    throw authenticationRejected();
  }
  if (!response?.body?.getReader) throw authenticationRejected();
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_USER_RESPONSE_BYTES) {
      try { await reader.cancel(); } catch {}
      throw authenticationRejected();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let parsed;
  try { parsed = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw authenticationRejected(); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw authenticationRejected();
  return parsed;
}

function verifiedUser(user, token, verifiedAt) {
  const confirmedAt = user.email_confirmed_at || user.phone_confirmed_at || user.confirmed_at;
  const bannedUntil = user.banned_until;
  const parsedBan = bannedUntil == null || bannedUntil === '' ? null : Date.parse(bannedUntil);
  if (
    user.id !== token.subject
    || user.aud !== 'authenticated'
    || user.role !== 'authenticated'
    || user.is_anonymous === true
    || user.deleted_at
    || (parsedBan != null && (!Number.isFinite(parsedBan) || parsedBan > verifiedAt))
    || !Number.isFinite(Date.parse(confirmedAt || ''))
    || !Number.isFinite(Date.parse(user.updated_at || ''))
  ) throw authenticationRejected();
  return Object.freeze({subject: token.subject});
}

export function makeMemberManagedVerifier(env, {
  transport = fetch,
  now = () => Date.now(),
  timeoutMs = DEFAULT_TIMEOUT_MS
} = {}) {
  const configuration = resolveConfiguration(env);
  if (typeof transport !== 'function' || typeof now !== 'function') {
    throw configurationError('Managed member verifier dependencies are invalid');
  }
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1_000 || timeoutMs > 10_000) {
    throw configurationError('Managed member verifier timeout is invalid');
  }
  return async function memberManagedVerifier({authorization} = {}) {
    const milliseconds = Number(now());
    if (!Number.isFinite(milliseconds) || milliseconds < 0) throw authenticationRejected();
    const token = verifiedToken(authorization, configuration, milliseconds);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await transport(`${configuration.origin}/auth/v1/user`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token.token}`,
          apikey: configuration.publishableKey
        },
        redirect: 'manual',
        signal: controller.signal
      });
      const contentType = String(response?.headers?.get?.('content-type') || '')
        .split(';', 1)[0]
        .trim()
        .toLowerCase();
      if (response?.status !== 200 || contentType !== 'application/json') {
        throw authenticationRejected();
      }
      const user = providerUser(await boundedJson(response));
      const verifiedAt = Number(now());
      if (!Number.isFinite(verifiedAt) || verifiedAt < 0
        || token.expiresAt <= Math.floor(verifiedAt / 1_000)) throw authenticationRejected();
      return verifiedUser(user, token, verifiedAt);
    } catch {
      throw authenticationRejected();
    } finally {
      clearTimeout(timeout);
    }
  };
}

export function memberAppEnvironment(env, options) {
  if (typeof env?.memberManagedVerifier === 'function') return env;
  if (!managedMemberAuthReadiness(env).configured) return env;
  return {...env, memberManagedVerifier: makeMemberManagedVerifier(env, options)};
}
