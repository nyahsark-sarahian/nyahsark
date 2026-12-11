const SUBJECT = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function adminSubjects(env = {}) {
  const raw = env.ADMIN_AUTH_SUBJECTS ?? env.ADMIN_APPROVED_SUBJECTS ?? env.SARAH_AUTH_SUB;
  if (typeof raw !== 'string') throw Error('Missing approved administrator subjects');

  const supplied = raw.split(/[\s,]+/).map(value => value.trim()).filter(Boolean);
  if (!supplied.length || supplied.length > 8 || supplied.some(value => !SUBJECT.test(value))) {
    throw Error('Invalid approved administrator subjects');
  }

  const normalized = supplied.map(value => value.toLowerCase());
  if (new Set(normalized).size !== normalized.length) throw Error('Duplicate approved administrator subject');
  return Object.freeze(normalized);
}
