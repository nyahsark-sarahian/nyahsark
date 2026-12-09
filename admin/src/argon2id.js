import {argon2Sync, randomBytes, timingSafeEqual} from 'node:crypto';

const DEFAULT_MEMORY = 19_456;
const DEFAULT_PASSES = 2;
const TAG_LENGTH = 32;
const SALT_BYTES = 16;

function b64(bytes) {
  return Buffer.from(bytes).toString('base64').replaceAll('=', '');
}

function fromB64(value) {
  const padded = value + '='.repeat((4 - (value.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

export function argon2Parameters(env = {}) {
  const memory = Number(env.MEMBER_ARGON2_MEMORY || DEFAULT_MEMORY);
  const passes = Number(env.MEMBER_ARGON2_PASSES || DEFAULT_PASSES);
  if (!Number.isSafeInteger(memory) || memory < 8_192 || memory > 1_048_576) {
    throw Object.assign(new Error('Argon2id memory cost is invalid'), {status: 503});
  }
  if (!Number.isSafeInteger(passes) || passes < 1 || passes > 6) {
    throw Object.assign(new Error('Argon2id pass count is invalid'), {status: 503});
  }
  return {memory, passes, parallelism: 1, tagLength: TAG_LENGTH};
}

export async function hashSecret(secret, env = {}, salt = randomBytes(SALT_BYTES)) {
  if (typeof secret !== 'string' || secret.length < 12 || secret.length > 200) {
    throw Object.assign(new Error('Password is invalid'), {status: 400});
  }
  if (!Buffer.isBuffer(salt) || salt.length < SALT_BYTES) {
    throw Object.assign(new Error('Argon2id salt is invalid'), {status: 503});
  }
  const parameters = argon2Parameters(env);
  const digest = argon2Sync('argon2id', {
    message: Buffer.from(secret, 'utf8'),
    nonce: salt,
    parallelism: parameters.parallelism,
    tagLength: parameters.tagLength,
    memory: parameters.memory,
    passes: parameters.passes
  });
  return {
    algorithm: 'ARGON2ID',
    salt: b64(salt),
    phc: `$argon2id$v=19$m=${parameters.memory},t=${parameters.passes},p=${parameters.parallelism}$${b64(salt)}$${b64(digest)}`
  };
}

export function parsePhc(phc) {
  const match = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=1\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/.exec(String(phc || ''));
  if (!match) throw Object.assign(new Error('Stored verifier is invalid'), {status: 503});
  return {
    memory: Number(match[1]),
    passes: Number(match[2]),
    salt: fromB64(match[3]),
    hash: fromB64(match[4])
  };
}

export async function verifySecret(secret, phc) {
  if (typeof secret !== 'string' || typeof phc !== 'string') return false;
  if (/md5|sha-?1|sha-?256|pbkdf2|scrypt/i.test(phc)) return false;
  let parsed;
  try { parsed = parsePhc(phc); }
  catch { return false; }
  let digest;
  try {
    digest = Buffer.from(argon2Sync('argon2id', {
      message: Buffer.from(secret, 'utf8'),
      nonce: parsed.salt,
      parallelism: 1,
      tagLength: parsed.hash.length,
      memory: parsed.memory,
      passes: parsed.passes
    }));
  } catch {
    return false;
  }
  if (digest.length !== parsed.hash.length) return false;
  return timingSafeEqual(digest, parsed.hash);
}
