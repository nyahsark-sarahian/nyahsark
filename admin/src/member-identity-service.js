import {randomBytes} from 'node:crypto';
import {HttpError} from './http.js';
import {hashSecret, verifySecret} from './argon2id.js';

export const MEMBER_ROLES = Object.freeze([
  'OWNER_SUPERADMIN',
  'BUYER',
  'MAKER',
  'CONTRIBUTOR',
  'PARISH_OPERATOR',
  'REVIEWER',
  'SUPPORT'
]);

const ROLE_PERMISSIONS = Object.freeze({
  OWNER_SUPERADMIN: Object.freeze([
    'app:home:read', 'app:members:write', 'app:roles:grant',
    'app:buyer:read', 'app:maker:read', 'app:contributor:read',
    'app:parish:read', 'app:review:read', 'app:support:read',
    'app:cart:read', 'app:checkout:sandbox', 'app:family:accept',
    'app:artisan:workspace', 'app:marketplace:read', 'app:marketplace:write',
    'app:contractor:apply', 'app:vault:read', 'app:verified:check', 'app:verified:review',
    'app:verified:register', 'app:accessibility:read', 'app:accessibility:request',
    'app:accessibility:publish', 'app:safeguarding:read', 'app:safeguarding:report',
    'app:safeguarding:publish', 'app:safeguarding:refer',
    'app:sacramental:read', 'app:sacramental:request', 'app:sacramental:publish',
    'app:charity:read', 'app:charity:inquire', 'app:charity:publish',
    'app:cyber:read', 'app:cyber:check', 'app:cyber:publish',
    'app:toolkit:read', 'app:toolkit:request', 'app:toolkit:publish',
    'app:volunteer:read', 'app:volunteer:apply', 'app:volunteer:publish',
    'app:fact:read', 'app:fact:claim', 'app:fact:review',
    'app:ethics:read', 'app:ethics:research', 'app:ethics:publish',
    'app:schedule:read', 'app:schedule:request', 'app:schedule:publish',
    'app:tribunal:read', 'app:tribunal:submit', 'app:tribunal:publish',
    'app:translate:read', 'app:translate:work', 'app:translate:publish',
    'app:health:read', 'app:health:research', 'app:health:publish',
    'app:ocia:read', 'app:ocia:plan', 'app:ocia:publish',
    'app:triage:read', 'app:triage:request', 'app:triage:publish',
    'app:accommodate:read', 'app:accommodate:request', 'app:accommodate:publish',
    'app:finance:read', 'app:finance:review', 'app:finance:publish',
    'app:ecumenical:read', 'app:ecumenical:research', 'app:ecumenical:publish',
    'app:literacy:read', 'app:literacy:learn', 'app:literacy:publish',
    'app:institute:read', 'app:institute:contribute', 'app:institute:publish',
    'app:crisis:read', 'app:crisis:report', 'app:crisis:command',
    'app:clergy:read', 'app:clergy:request', 'app:clergy:office',
    'app:seminary:read', 'app:seminary:study', 'app:seminary:form',
    'app:archive:read', 'app:archive:research', 'app:archive:verify',
    'app:heritage:read', 'app:heritage:report', 'app:heritage:register',
    'app:curia:read', 'app:curia:search', 'app:curia:author',
    'app:rights:read', 'app:rights:research', 'app:rights:review',
    'app:appointments:read', 'app:appointments:track', 'app:appointments:coordinate',
    'app:synod:read', 'app:synod:respond', 'app:synod:moderate',
    'app:canon:read', 'app:canon:research', 'app:canon:review',
    'app:homily:read', 'app:homily:research', 'app:homily:review',
    'app:liturgy:read', 'app:liturgy:research', 'app:liturgy:review',
    'app:music:read', 'app:music:plan', 'app:music:direct',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask', 'app:evangel:review',
    'app:vocation:read', 'app:vocation:ask', 'app:vocation:review',
    'app:adoration:read', 'app:adoration:reserve', 'app:adoration:coordinate',
    'app:facilities:read', 'app:facilities:report', 'app:facilities:coordinate',
    'app:manuscript:read', 'app:manuscript:curate',
    'app:language:read', 'app:language:contribute', 'app:language:curate'
  ]),
  BUYER: Object.freeze([
    'app:home:read', 'app:buyer:read', 'app:cart:read', 'app:checkout:sandbox',
    'app:family:accept', 'app:marketplace:read', 'app:marketplace:write',
    'app:contractor:apply', 'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ]),
  MAKER: Object.freeze([
    'app:home:read', 'app:maker:read', 'app:family:accept', 'app:artisan:workspace',
    'app:marketplace:read', 'app:contractor:apply', 'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ]),
  CONTRIBUTOR: Object.freeze([
    'app:home:read', 'app:contributor:read', 'app:family:accept', 'app:vault:read',
    'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ]),
  PARISH_OPERATOR: Object.freeze([
    'app:home:read', 'app:parish:read', 'app:family:accept',
    'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ]),
  REVIEWER: Object.freeze([
    'app:home:read', 'app:review:read', 'app:family:accept', 'app:marketplace:read',
    'app:marketplace:write', 'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ]),
  SUPPORT: Object.freeze([
    'app:home:read', 'app:support:read', 'app:family:accept', 'app:marketplace:read',
    'app:vault:read', 'app:verified:check', 'app:verified:review',
    'app:accessibility:read', 'app:accessibility:request',
    'app:safeguarding:read', 'app:safeguarding:report',
    'app:sacramental:read', 'app:sacramental:request',
    'app:charity:read', 'app:charity:inquire',
    'app:cyber:read', 'app:cyber:check',
    'app:toolkit:read', 'app:toolkit:request',
    'app:volunteer:read', 'app:volunteer:apply',
    'app:fact:read', 'app:fact:claim',
    'app:ethics:read', 'app:ethics:research',
    'app:schedule:read', 'app:schedule:request',
    'app:tribunal:read', 'app:tribunal:submit',
    'app:translate:read', 'app:translate:work',
    'app:health:read', 'app:health:research',
    'app:ocia:read', 'app:ocia:plan',
    'app:triage:read', 'app:triage:request',
    'app:accommodate:read', 'app:accommodate:request',
    'app:finance:read', 'app:finance:review',
    'app:ecumenical:read', 'app:ecumenical:research',
    'app:literacy:read', 'app:literacy:learn',
    'app:institute:read', 'app:institute:contribute',
    'app:crisis:read', 'app:crisis:report',
    'app:clergy:read', 'app:clergy:request',
    'app:seminary:read', 'app:seminary:study',
    'app:archive:read', 'app:archive:research',
    'app:heritage:read', 'app:heritage:report',
    'app:curia:read', 'app:curia:search',
    'app:rights:read', 'app:rights:research',
    'app:appointments:read', 'app:appointments:track',
    'app:synod:read', 'app:synod:respond',
    'app:canon:read', 'app:canon:research',
    'app:homily:read', 'app:homily:research',
    'app:liturgy:read', 'app:liturgy:research',
    'app:music:read', 'app:music:plan',
    'app:journal:read', 'app:journal:write',
    'app:evangel:read', 'app:evangel:ask',
    'app:vocation:read', 'app:vocation:ask',
    'app:adoration:read', 'app:adoration:reserve',
    'app:facilities:read', 'app:facilities:report',
    'app:manuscript:read',
    'app:language:read', 'app:language:contribute'
  ])
});

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HANDLE_PATTERN = /^[a-z][a-z0-9-]{2,47}$/;
const LOCAL_TOKEN_PATTERN = /^nya1\.[A-Za-z0-9_-]{32,128}$/;
const JWT_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const SESSION_TTL_SECONDS = 12 * 60 * 60;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function fail(status, message, details) {
  throw new HttpError(status, message, details);
}

function text(value, label, {min = 1, max}) {
  if (typeof value !== 'string') fail(400, `${label} is invalid`);
  let normalized;
  try { normalized = value.normalize('NFKC').trim(); }
  catch { fail(400, `${label} is invalid`); }
  if (UNSAFE.test(normalized) || Array.from(normalized).length < min || Array.from(normalized).length > max) {
    fail(400, `${label} is invalid`);
  }
  return normalized;
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value) || UNSAFE.test(value)) fail(400, 'Request is invalid');
  return value;
}

function handleValue(value) {
  const handle = text(value, 'Handle', {min: 3, max: 48}).toLowerCase();
  if (!HANDLE_PATTERN.test(handle) || handle.includes('--')) fail(400, 'Handle is invalid');
  return handle;
}

function roleValue(value) {
  if (!MEMBER_ROLES.includes(value)) fail(400, 'Role is invalid');
  return value;
}

function passwordValue(value, handle) {
  const password = text(value, 'Password', {min: 12, max: 200});
  if (password.toLowerCase() === handle || /\s{2,}/.test(password)) fail(400, 'Password is invalid');
  return password;
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(secret, value) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    fail(503, 'Member identity is temporarily unavailable');
  }
}

function sessionPepper(env) {
  const pepper = env?.MEMBER_SESSION_PEPPER;
  if (typeof pepper !== 'string' || pepper.length < 32) fail(503, 'Member session secret is missing');
  return pepper;
}

function bootstrapSecret(env) {
  const secret = env?.MEMBER_BOOTSTRAP_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) fail(503, 'Member bootstrap secret is missing');
  return secret;
}

function permissionsFor(roles) {
  const granted = new Set();
  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role] || []) granted.add(permission);
  }
  return granted;
}

export function requirePermission(principal, permission) {
  if (!principal?.accountId || !Array.isArray(principal.roles)) fail(401, 'Authentication required');
  if (!permissionsFor(principal.roles).has(permission)) fail(403, 'Permission denied');
  return true;
}

async function loadRoles(database, accountId) {
  const rows = await database.prepare(
    "SELECT role FROM member_role_assignments WHERE account_id=? AND status='ACTIVE' ORDER BY role"
  ).bind(accountId).all();
  return (rows?.results || []).map((row) => row.role);
}

async function loadAccount(database, {accountId, handle, providerSubject}) {
  let row;
  if (accountId) {
    row = await database.prepare(
      "SELECT id,account_subject,handle,provider,provider_subject,status,must_change_password FROM member_accounts WHERE id=?"
    ).bind(accountId).first();
  } else if (handle) {
    row = await database.prepare(
      "SELECT id,account_subject,handle,provider,provider_subject,status,must_change_password FROM member_accounts WHERE handle=?"
    ).bind(handle).first();
  } else if (providerSubject) {
    row = await database.prepare(
      "SELECT id,account_subject,handle,provider,provider_subject,status,must_change_password FROM member_accounts WHERE provider_subject=?"
    ).bind(providerSubject).first();
  }
  if (!row || row.status !== 'ACTIVE') return null;
  const roles = await loadRoles(database, row.id);
  return {
    accountId: row.id,
    subject: row.account_subject,
    handle: row.handle,
    provider: row.provider,
    providerSubject: row.provider_subject,
    mustChangePassword: Number(row.must_change_password) === 1,
    roles
  };
}

function publicAccount(account, extra = {}) {
  return {
    account_id: account.accountId || account.account_id,
    account_subject: account.subject || account.account_subject,
    handle: account.handle,
    provider: account.provider,
    provider_subject: account.providerSubject || account.provider_subject || null,
    roles: account.roles,
    must_change_password: Boolean(account.mustChangePassword ?? account.must_change_password),
    verifier: 'ARGON2ID',
    ...extra
  };
}

async function writeAudit(database, {
  id,
  accountId = null,
  action,
  actorSubject,
  requestId: idValue,
  requestHash,
  result
}) {
  await database.prepare(
    `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
     VALUES(?,?,?,?,?,?,?)`
  ).bind(id, accountId, action, actorSubject, idValue, requestHash, JSON.stringify(result)).run();
}

async function commandReplay(database, idValue, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM member_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) fail(409, 'Member request conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function bearerToken(authorization) {
  if (typeof authorization !== 'string') return '';
  return authorization.match(/^Bearer ([A-Za-z0-9._-]{1,16000})$/)?.[1] || '';
}

export async function bootstrapOwner(database, input, env) {
  requireDatabase(database);
  bootstrapSecret(env);
  sessionPepper(env);
  const idValue = requestId(input?.requestId);
  const handle = handleValue(input?.handle);
  const password = passwordValue(input?.password, handle);
  const providerSubject = input?.providerSubject
    ? text(input.providerSubject, 'Provider subject', {min: 8, max: 120})
    : null;
  if (providerSubject && !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/.test(providerSubject)) {
    fail(400, 'Provider subject is invalid');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-bootstrap.v1',
    request_id: idValue,
    handle,
    provider_subject: providerSubject,
    role: 'OWNER_SUPERADMIN'
  }));
  const replay = await commandReplay(database, idValue, requestHash);
  if (replay) return replay;
  const existingOwner = await database.prepare(
    "SELECT account_id FROM member_role_assignments WHERE role='OWNER_SUPERADMIN' AND status='ACTIVE' LIMIT 1"
  ).first();
  if (existingOwner) fail(409, 'Owner identity already exists');
  const hashed = await hashSecret(password, env);
  const accountId = `member-acct-${(await sha256Hex(`${idValue}\naccount`)).slice(0, 32)}`;
  const subject = `member-${(await sha256Hex(`${idValue}\nsubject`)).slice(0, 32)}`;
  const credentialId = `member-cred-${(await sha256Hex(`${idValue}\ncredential`)).slice(0, 32)}`;
  const roleId = `member-role-${(await sha256Hex(`${idValue}\nrole`)).slice(0, 32)}`;
  const commandId = `member-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const auditId = `member-aud-${(await sha256Hex(`${idValue}\naudit`)).slice(0, 32)}`;
  const result = publicAccount({
    accountId,
    subject,
    handle,
    provider: providerSubject ? 'MANAGED_SUPABASE' : 'LOCAL_ARGON2ID',
    providerSubject,
    mustChangePassword: true,
    roles: ['OWNER_SUPERADMIN']
  }, {role: 'OWNER_SUPERADMIN'});
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO member_accounts(
          id,account_subject,handle,provider,provider_subject,status,must_change_password
        ) VALUES(?,?,?,?,?,'ACTIVE',1)`
      ).bind(accountId, subject, handle, result.provider, providerSubject),
      database.prepare(
        `INSERT INTO member_credentials(id,account_id,algorithm,salt,phc_hash,active)
         VALUES(?,?,'ARGON2ID',?, ?,1)`
      ).bind(credentialId, accountId, hashed.salt, hashed.phc),
      database.prepare(
        `INSERT INTO member_role_assignments(id,account_id,role,status,granted_by)
         VALUES(?,?,'OWNER_SUPERADMIN','ACTIVE','bootstrap')`
      ).bind(roleId, accountId),
      database.prepare(
        `INSERT INTO member_commands(id,account_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,'BOOTSTRAP',?)`
      ).bind(commandId, accountId, idValue, requestHash, JSON.stringify(result)),
      database.prepare(
        `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?, 'BOOTSTRAP', 'bootstrap', ?, ?, ?)`
      ).bind(auditId, accountId, idValue, requestHash, JSON.stringify({handle, role: 'OWNER_SUPERADMIN'}))
    ]);
  } catch (error) {
    if (String(error?.message || error).includes('UNIQUE')) fail(409, 'Owner identity already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createMemberWithRole(database, input, actor, env) {
  requireDatabase(database);
  requirePermission(actor, 'app:members:write');
  const idValue = requestId(input?.requestId);
  const handle = handleValue(input?.handle);
  const password = passwordValue(input?.password, handle);
  const role = roleValue(input?.role);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-create.v1',
    request_id: idValue,
    handle,
    role,
    actor: actor.subject
  }));
  const replay = await commandReplay(database, idValue, requestHash);
  if (replay) return replay;
  const hashed = await hashSecret(password, env);
  const accountId = `member-acct-${(await sha256Hex(`${idValue}\naccount`)).slice(0, 32)}`;
  const subject = `member-${(await sha256Hex(`${idValue}\nsubject`)).slice(0, 32)}`;
  const credentialId = `member-cred-${(await sha256Hex(`${idValue}\ncredential`)).slice(0, 32)}`;
  const roleId = `member-role-${(await sha256Hex(`${idValue}\nrole`)).slice(0, 32)}`;
  const commandId = `member-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const auditId = `member-aud-${(await sha256Hex(`${idValue}\naudit`)).slice(0, 32)}`;
  const result = publicAccount({
    accountId,
    subject,
    handle,
    provider: 'LOCAL_ARGON2ID',
    providerSubject: null,
    mustChangePassword: true,
    roles: [role]
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO member_accounts(
          id,account_subject,handle,provider,provider_subject,status,must_change_password
        ) VALUES(?,?,?,'LOCAL_ARGON2ID',NULL,'ACTIVE',1)`
      ).bind(accountId, subject, handle),
      database.prepare(
        `INSERT INTO member_credentials(id,account_id,algorithm,salt,phc_hash,active)
         VALUES(?,?,'ARGON2ID',?, ?,1)`
      ).bind(credentialId, accountId, hashed.salt, hashed.phc),
      database.prepare(
        `INSERT INTO member_role_assignments(id,account_id,role,status,granted_by)
         VALUES(?,?,?,'ACTIVE',?)`
      ).bind(roleId, accountId, role, actor.subject),
      database.prepare(
        `INSERT INTO member_commands(id,account_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,'CREATE_MEMBER',?)`
      ).bind(commandId, accountId, idValue, requestHash, JSON.stringify(result)),
      database.prepare(
        `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?, 'CREATE_MEMBER', ?, ?, ?, ?)`
      ).bind(auditId, accountId, actor.subject, idValue, requestHash, JSON.stringify({handle, role}))
    ]);
  } catch (error) {
    if (String(error?.message || error).includes('UNIQUE')) fail(409, 'Member already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

async function issueSession(database, account, env, idValue, requestHash) {
  const pepper = sessionPepper(env);
  const token = `nya1.${randomBytes(32).toString('base64url')}`;
  const tokenHash = await hmacHex(pepper, token);
  const sessionId = `member-sess-${(await sha256Hex(`${idValue}\nsession`)).slice(0, 32)}`;
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const commandId = `member-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const auditId = `member-aud-${(await sha256Hex(`${idValue}\naudit`)).slice(0, 32)}`;
  const result = {
    ...publicAccount(account),
    session_id: sessionId,
    expires_at: expiresAt
  };
  await database.batch([
    database.prepare(
      `INSERT INTO member_sessions(id,account_id,token_hash,expires_at,revoked) VALUES(?,?,?,?,0)`
    ).bind(sessionId, account.accountId, tokenHash, expiresAt),
    database.prepare(
      `INSERT INTO member_commands(id,account_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'SIGN_IN',?)`
    ).bind(commandId, account.accountId, idValue, requestHash, JSON.stringify(result)),
    database.prepare(
      `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
       VALUES(?,?, 'SIGN_IN', ?, ?, ?, ?)`
    ).bind(auditId, account.accountId, account.subject, idValue, requestHash, JSON.stringify({
      handle: account.handle,
      rotation_required: account.mustChangePassword
    }))
  ]);
  return {...result, token, idempotent: false};
}

export async function signInLocal(database, input, env) {
  requireDatabase(database);
  const idValue = requestId(input?.requestId);
  const handle = handleValue(input?.handle);
  const password = passwordValue(input?.password, handle);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-signin.v1',
    request_id: idValue,
    handle
  }));
  const replay = await commandReplay(database, idValue, requestHash);
  if (replay) {
    fail(401, 'Authentication required');
  }
  const account = await loadAccount(database, {handle});
  const credential = account
    ? await database.prepare(
      "SELECT phc_hash FROM member_credentials WHERE account_id=? AND active=1 ORDER BY created_at DESC LIMIT 1"
    ).bind(account.accountId).first()
    : null;
  const ok = credential ? await verifySecret(password, credential.phc_hash) : await verifySecret(password, '$argon2id$v=19$m=8192,t=1,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  if (!account || !ok) {
    const auditId = `member-aud-${(await sha256Hex(`${idValue}\ndenied`)).slice(0, 32)}`;
    try {
      await writeAudit(database, {
        id: auditId,
        action: 'AUTH_DENIED',
        actorSubject: 'anonymous',
        requestId: idValue,
        requestHash,
        result: {handle, reason: 'invalid'}
      });
    } catch {}
    fail(401, 'Authentication required');
  }
  return issueSession(database, account, env, idValue, requestHash);
}

export async function changeMemberPassword(database, input, actor, env) {
  requireDatabase(database);
  if (!actor?.accountId) fail(401, 'Authentication required');
  const idValue = requestId(input?.requestId);
  const currentPassword = passwordValue(input?.currentPassword, actor.handle || 'current');
  const nextPassword = passwordValue(input?.nextPassword, actor.handle || 'next');
  if (currentPassword === nextPassword) fail(400, 'Password is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-password-change.v1',
    request_id: idValue,
    account_id: actor.accountId
  }));
  const replay = await commandReplay(database, idValue, requestHash);
  if (replay) return replay;
  const credential = await database.prepare(
    "SELECT id,phc_hash FROM member_credentials WHERE account_id=? AND active=1 ORDER BY created_at DESC LIMIT 1"
  ).bind(actor.accountId).first();
  if (!credential || !await verifySecret(currentPassword, credential.phc_hash)) {
    fail(401, 'Authentication required');
  }
  const hashed = await hashSecret(nextPassword, env);
  const credentialId = `member-cred-${(await sha256Hex(`${idValue}\ncredential`)).slice(0, 32)}`;
  const commandId = `member-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const auditId = `member-aud-${(await sha256Hex(`${idValue}\naudit`)).slice(0, 32)}`;
  const result = {account_id: actor.accountId, must_change_password: false};
  await database.batch([
    database.prepare('UPDATE member_credentials SET active=0 WHERE account_id=? AND active=1').bind(actor.accountId),
    database.prepare(
      `INSERT INTO member_credentials(id,account_id,algorithm,salt,phc_hash,active)
       VALUES(?,?,'ARGON2ID',?, ?,1)`
    ).bind(credentialId, actor.accountId, hashed.salt, hashed.phc),
    database.prepare('UPDATE member_accounts SET must_change_password=0, updated_at=unixepoch() WHERE id=?').bind(actor.accountId),
    database.prepare(
      `INSERT INTO member_commands(id,account_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'PASSWORD_CHANGE',?)`
    ).bind(commandId, actor.accountId, idValue, requestHash, JSON.stringify(result)),
    database.prepare(
      `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
       VALUES(?,?, 'PASSWORD_CHANGE', ?, ?, ?, ?)`
    ).bind(auditId, actor.accountId, actor.subject, idValue, requestHash, JSON.stringify({rotated: true}))
  ]);
  return {...result, idempotent: false};
}

export async function revokeMemberSession(database, input, env) {
  requireDatabase(database);
  const idValue = requestId(input?.requestId);
  const token = text(input?.token, 'Session', {min: 20, max: 200});
  if (!LOCAL_TOKEN_PATTERN.test(token)) fail(401, 'Authentication required');
  const tokenHash = await hmacHex(sessionPepper(env), token);
  const session = await database.prepare(
    'SELECT id,account_id FROM member_sessions WHERE token_hash=? AND revoked=0'
  ).bind(tokenHash).first();
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-signout.v1',
    request_id: idValue,
    session_id: session?.id || 'none'
  }));
  const replay = await commandReplay(database, idValue, requestHash);
  if (replay) return replay;
  if (!session) fail(401, 'Authentication required');
  const commandId = `member-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const auditId = `member-aud-${(await sha256Hex(`${idValue}\naudit`)).slice(0, 32)}`;
  const result = {revoked: true, session_id: session.id};
  await database.batch([
    database.prepare('UPDATE member_sessions SET revoked=1 WHERE id=?').bind(session.id),
    database.prepare(
      `INSERT INTO member_commands(id,account_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'SIGN_OUT',?)`
    ).bind(commandId, session.account_id, idValue, requestHash, JSON.stringify(result)),
    database.prepare(
      `INSERT INTO member_audit_events(id,account_id,action,actor_subject,request_id,request_hash,result_json)
       VALUES(?,?, 'SIGN_OUT', ?, ?, ?, ?)`
    ).bind(auditId, session.account_id, 'member-session', idValue, requestHash, JSON.stringify({revoked: true}))
  ]);
  return {...result, idempotent: false};
}

export async function verifyMemberRequest(database, input, env) {
  requireDatabase(database);
  const authorization = input?.authorization || '';
  const token = bearerToken(authorization) || (typeof input?.cookieToken === 'string' ? input.cookieToken : '');
  if (!token) fail(401, 'Authentication required');
  if (JWT_PATTERN.test(token) && !token.startsWith('nya1.')) {
    if (typeof env?.memberManagedVerifier !== 'function') fail(401, 'Authentication required');
    let managed;
    try { managed = await env.memberManagedVerifier({authorization: `Bearer ${token}`}); }
    catch { fail(401, 'Authentication required'); }
    if (!managed?.subject) fail(401, 'Authentication required');
    const account = await loadAccount(database, {providerSubject: managed.subject});
    if (!account) fail(401, 'Authentication required');
    return {...account, source: 'MANAGED'};
  }
  if (!LOCAL_TOKEN_PATTERN.test(token)) fail(401, 'Authentication required');
  const tokenHash = await hmacHex(sessionPepper(env), token);
  const now = Math.floor(Date.now() / 1000);
  const session = await database.prepare(
    'SELECT id,account_id,expires_at,revoked FROM member_sessions WHERE token_hash=?'
  ).bind(tokenHash).first();
  if (!session || Number(session.revoked) === 1 || Number(session.expires_at) <= now) {
    fail(401, 'Authentication required');
  }
  const account = await loadAccount(database, {accountId: session.account_id});
  if (!account) fail(401, 'Authentication required');
  return {...account, source: 'LOCAL_SESSION', sessionId: session.id};
}

export async function getAppHome(database, principal) {
  requireDatabase(database);
  requirePermission(principal, 'app:home:read');
  if (principal.mustChangePassword) {
    fail(403, 'Password change required', {code: 'PASSWORD_CHANGE_REQUIRED'});
  }
  const owner = principal.roles.includes('OWNER_SUPERADMIN');
  const items = owner ? [{
    kind: 'identity',
    title: 'Signed-in workspace',
    handle: principal.handle,
    roles: principal.roles
  }] : [];
  return {
    state: items.length ? 'ready' : 'empty',
    handle: principal.handle,
    roles: principal.roles,
    source: principal.source || 'LOCAL_SESSION',
    items
  };
}

export function parseSessionCookie(header) {
  if (typeof header !== 'string' || !header) return '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === 'nyahsark_member_session') return rest.join('=');
  }
  return '';
}
