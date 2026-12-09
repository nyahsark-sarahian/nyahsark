export class HttpError extends Error {
  constructor(status, code) {
    super('Request could not be completed');
    this.status = status;
    this.code = code;
  }
}

const KNOWN = [
  'last_superadmin', 'illegal_transition', 'state_conflict', 'productive_work_gate',
  'append_only', 'state_is_event_sourced', 'classification_not_approved', 'immutable_version'
];

export function mapError(error) {
  if (error instanceof HttpError) {
    return {status: error.status, body: {error: error.message, code: error.code}};
  }
  const message = String(error?.message || '');
  if (message.includes('subject_profile_mismatch')) {
    return {status: 403, body: {error: 'Request could not be completed', code: 'subject_profile_mismatch'}};
  }
  const code = KNOWN.find((item) => message.includes(item));
  if (code) return {status: 409, body: {error: 'Request could not be completed', code}};
  return {status: 500, body: {error: 'Request could not be completed', code: 'internal'}};
}

export function assertText(value, max, {allowBlank = false} = {}) {
  if (typeof value !== 'string') throw new HttpError(400, 'invalid_request');
  const normalized = value.normalize('NFKC');
  if (normalized.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(normalized)) {
    throw new HttpError(400, 'invalid_request');
  }
  if (!allowBlank && !normalized.trim()) throw new HttpError(400, 'invalid_request');
  return normalized.trim();
}
