import {HttpError} from './errors.js';

export function declaredBodyTooLarge(contentLength, maxBytes) {
  if (contentLength === undefined || contentLength === null || contentLength === '') return false;
  const text = String(contentLength);
  return !/^\d+$/.test(text) || Number(text) > maxBytes;
}

export async function collectLimited(source, maxBytes) {
  const iterator = source[Symbol.asyncIterator]();
  const chunks = [];
  let total = 0;
  while (true) {
    const next = await iterator.next();
    if (next.done) break;
    const bytes = next.value instanceof Uint8Array ? next.value : new Uint8Array(next.value);
    total += bytes.byteLength;
    if (total > maxBytes) {
      await iterator.return?.();
      throw new HttpError(413, 'too_large');
    }
    chunks.push(bytes);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function readBodyLimited(request, maxBytes) {
  if (declaredBodyTooLarge(request.headers.get('content-length'), maxBytes)) throw new HttpError(413, 'too_large');
  if (!request.body) return new Uint8Array();
  return collectLimited(request.body, maxBytes);
}
