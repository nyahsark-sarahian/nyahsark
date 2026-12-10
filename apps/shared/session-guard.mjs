export const SESSION_EXPIRED = 'Session expired. Sign in again.';

export function isAuthFailure(caught) {
  return caught?.status === 401
    || /authentication required|session expired/i.test(String(caught?.message || ''));
}

export function authFailureMessage(caught) {
  return isAuthFailure(caught) ? SESSION_EXPIRED : String(caught?.message || SESSION_EXPIRED);
}
