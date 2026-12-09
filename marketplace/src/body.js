function fail(code, status) {
  return Object.assign(new Error(code), {code, status});
}

export async function readLimitedBody(request, limit) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw fail('invalid_body_limit', 500);
  const rawLength = request.headers.get('content-length');
  if (rawLength !== null) {
    if (!/^\d+$/.test(rawLength)) throw fail('invalid_content_length', 400);
    const declared = Number(rawLength);
    if (!Number.isSafeInteger(declared)) throw fail('invalid_content_length', 400);
    if (declared > limit) throw fail('body_too_large', 413);
  }
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array)) throw fail('invalid_body', 400);
      total += value.byteLength;
      if (total > limit) {
        try { await reader.cancel('body_too_large'); }
        catch { /* Preserve the deterministic size error if cancellation itself fails. */ }
        throw fail('body_too_large', 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
