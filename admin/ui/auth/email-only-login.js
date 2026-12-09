const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

export function normalizeAdminEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!email || email.includes(' ') || !EMAIL.test(email)) return null;
  return email;
}

export function recoveryEmail(value) {
  return normalizeAdminEmail(value);
}
