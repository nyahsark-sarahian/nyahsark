import {createCipheriv, createDecipheriv, randomBytes} from 'node:crypto';

export function journalKeyFrom(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(value)) return null;
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) return null;
  return key;
}

export function encryptPrivateNote(plain, key, userId) {
  if (!key) throw Object.assign(new Error('journal_key_missing'), {code: 'journal_key_missing'});
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(`note:${userId}`));
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return JSON.stringify({v: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64')});
}

export function decryptPrivateNote(envelope, key, userId) {
  const parsed = JSON.parse(envelope);
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(parsed.iv, 'base64'));
  decipher.setAAD(Buffer.from(`note:${userId}`));
  decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(parsed.data, 'base64')), decipher.final()]).toString('utf8');
}
