const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

export function newRequestId(prefix = 'local') {
  const stamp = Date.now().toString(36);
  const entropy = Math.random().toString(36).slice(2, 10);
  const id = `${prefix}-${stamp}-${entropy}`;
  if (!ID_PATTERN.test(id)) throw new Error('Generated request id is invalid');
  return id;
}

export function parseAmountToCents(value) {
  if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
  const text = String(value ?? '').trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
  const cents = Math.round(Number(text) * 100);
  if (!Number.isSafeInteger(cents) || cents < 100 || cents > 100_000_000) return null;
  return cents;
}
