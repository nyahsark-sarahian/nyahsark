import {WEBHOOK_TOLERANCE_SECONDS} from './constants.js';
import {acceptEvent} from './engine.js';
import {readLimitedBody} from './body.js';

export const BODY_LIMIT = 64 * 1024;

function fail(code, status) {
  return Object.assign(new Error(code), {code, status});
}

function hexBytes(value) {
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  return bytes;
}

export async function signWebhook(secret, body, timestamp) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${body}`)));
  return `t=${timestamp},v1=${[...mac].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

async function verifySignature(bytes, header, secret, now) {
  if (typeof header !== 'string' || header.length > 4096) throw fail('signature_invalid', 401);
  let timestamp = null;
  const signatures = [];
  for (const part of header.split(',')) {
    const separator = part.indexOf('=');
    if (separator < 1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key === 't' && timestamp === null && /^\d{1,16}$/.test(value)) timestamp = Number(value);
    if (key === 'v1' && /^[a-f0-9]{64}$/i.test(value)) signatures.push(value.toLowerCase());
  }
  if (!Number.isSafeInteger(timestamp) || !signatures.length) throw fail('signature_invalid', 401);
  if (Math.abs(now - timestamp) > WEBHOOK_TOLERANCE_SECONDS) throw fail('signature_stale', 401);
  const prefix = new TextEncoder().encode(`${timestamp}.`);
  const signed = new Uint8Array(prefix.byteLength + bytes.byteLength);
  signed.set(prefix, 0);
  signed.set(bytes, prefix.byteLength);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
  for (const signature of signatures) {
    if (await crypto.subtle.verify('HMAC', key, hexBytes(signature), signed)) return;
  }
  throw fail('signature_invalid', 401);
}

export async function verifyAndAccept(sqlite, env, request, now) {
  if (typeof env.WEBHOOK_SECRET !== 'string' || !env.WEBHOOK_SECRET.startsWith('whsec_') || env.WEBHOOK_SECRET.length < 16) {
    throw fail('webhook_not_configured', 503);
  }
  const bytes = await readLimitedBody(request, BODY_LIMIT);
  await verifySignature(bytes, request.headers.get('stripe-signature'), env.WEBHOOK_SECRET, now);
  let event;
  try { event = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw fail('invalid_event', 400); }
  return acceptEvent(sqlite, event, now);
}
