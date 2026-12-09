const SECRET = /(sk|rk)_(live|test)_[A-Za-z0-9_]{8,}|whsec_[A-Za-z0-9_]{8,}|acct_[A-Za-z0-9]{6,}|account_link|connect\.stripe\.com\/setup/i;
const SECRET_KEY = /password|secret|authorization|ciphertext|account_link|ssn|ein|bank|routing/i;

export function redact(value) {
  if (typeof value === 'string') return SECRET.test(value) ? '[redacted]' : value;
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      if (SECRET_KEY.test(key)) out[key] = '[redacted]';
      else out[key] = redact(item);
    }
    return out;
  }
  return value;
}
