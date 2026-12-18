import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GRANT_ROLES = new Set(['OWNER', 'STEWARD', 'COORDINATOR', 'FINANCE']);
const FINANCE_ROLES = new Set(['OWNER', 'FINANCE']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_organization_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Rosary organization retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requireOrgGrant(database, organizationId, accountId, roles) {
  const placeholders = roles.map(() => '?').join(',');
  const grant = await database.prepare(
    `SELECT role_code FROM rosary_organization_role_grants
     WHERE organization_id=? AND account_id=? AND status='ACTIVE' AND role_code IN (${placeholders})`
  ).bind(organizationId, accountId, ...roles).first();
  return grant?.role_code ?? null;
}

export async function registerRosaryOrganization(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary organizations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.founderAccountId !== 'string' || !ID_PATTERN.test(input.founderAccountId)) {
    invalid('Founder account is invalid');
  }
  const account = await database.prepare(
    'SELECT id FROM rosary_accounts WHERE id=? AND status=\'ACTIVE\''
  ).bind(input.founderAccountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  const publicSlug = textField(input.publicSlug, 'Organization slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Organization slug is invalid');
  const displayName = textField(input.displayName, 'Organization name', {min: 1, max: 160});
  const sandboxBalanceMinor = Number.isSafeInteger(input?.sandboxBalanceMinor) ? input.sandboxBalanceMinor : 0;
  const currency = textField(input.currency || 'USD', 'Currency', {min: 3, max: 3}).toUpperCase();
  const orgHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization.v1',
    public_slug: publicSlug,
    display_name: displayName,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-register.v1',
    request_id: input.requestId,
    content_hash: orgHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const orgId = `rosary-org-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const grantId = `rosary-orggrant-${(await sha256Hex(`${input.requestId}\nowner`)).slice(0, 32)}`;
  const commandId = `rosary-orgcmd-${(await sha256Hex(`${input.requestId}\nregister`)).slice(0, 32)}`;
  const grantHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-role-grant.v1',
    organization_id: orgId,
    account_id: input.founderAccountId,
    role_code: 'OWNER',
    status: 'ACTIVE'
  }));
  const financeHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-finance.v1',
    organization_id: orgId,
    sandbox_balance_minor: sandboxBalanceMinor,
    currency,
    live_payment_executed: false
  }));
  const result = {
    organization_id: orgId,
    public_slug: publicSlug,
    display_name: displayName,
    status: 'ACTIVE',
    founder_account_id: input.founderAccountId,
    owner_grant_id: grantId,
    faith_scope: 'CATHOLIC',
    content_hash: orgHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_organizations(id,public_slug,display_name,status,faith_scope,content_hash)
         VALUES(?,?,?,'ACTIVE','CATHOLIC',?)`
      ).bind(orgId, publicSlug, displayName, orgHash),
      database.prepare(
        `INSERT INTO rosary_organization_role_grants(id,organization_id,account_id,role_code,status,content_hash)
         VALUES(?,?,?,'OWNER','ACTIVE',?)`
      ).bind(grantId, orgId, input.founderAccountId, grantHash),
      database.prepare(
        `INSERT INTO rosary_organization_finance_summaries(
          organization_id,sandbox_balance_minor,currency,live_payment_executed,content_hash
        ) VALUES(?,?,?,0,?)`
      ).bind(orgId, sandboxBalanceMinor, currency, financeHash),
      database.prepare(
        `INSERT INTO rosary_organization_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'REGISTER_ORGANIZATION',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Organization slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function grantRosaryOrganizationRole(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary organizations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.organizationId !== 'string' || !ID_PATTERN.test(input.organizationId)) {
    invalid('Organization is invalid');
  }
  if (typeof input?.accountId !== 'string' || !ID_PATTERN.test(input.accountId)) invalid('Account is invalid');
  if (!GRANT_ROLES.has(input.roleCode)) invalid('Role is invalid');
  const org = await database.prepare(
    'SELECT id,status FROM rosary_organizations WHERE id=?'
  ).bind(input.organizationId).first();
  if (!org || org.status !== 'ACTIVE') throw new HttpError(404, 'Organization not found');
  const account = await database.prepare(
    'SELECT id FROM rosary_accounts WHERE id=? AND status=\'ACTIVE\''
  ).bind(input.accountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-role-grant.v1',
    organization_id: input.organizationId,
    account_id: input.accountId,
    role_code: input.roleCode,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-grant-role.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `rosary-orggrant-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-orgcmd-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId,
    organization_id: input.organizationId,
    account_id: input.accountId,
    role_code: input.roleCode,
    status: 'ACTIVE',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_organization_role_grants(id,organization_id,account_id,role_code,status,content_hash)
         VALUES(?,?,?,?, 'ACTIVE',?)`
      ).bind(grantId, input.organizationId, input.accountId, input.roleCode, contentHash),
      database.prepare(
        `INSERT INTO rosary_organization_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'GRANT_ROLE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Role grant already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function revokeRosaryOrganizationRole(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary organizations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  const grant = await database.prepare(
    `SELECT id,organization_id,account_id,role_code,status
     FROM rosary_organization_role_grants WHERE id=?`
  ).bind(input.grantId).first();
  if (!grant || grant.status !== 'ACTIVE') throw new HttpError(404, 'Role grant not found');
  if (grant.role_code === 'OWNER') {
    const ownerCount = await database.prepare(
      `SELECT COUNT(*) AS n FROM rosary_organization_role_grants
       WHERE organization_id=? AND role_code='OWNER' AND status='ACTIVE'`
    ).bind(grant.organization_id).first();
    if (Number(ownerCount?.n) <= 1) {
      throw new HttpError(409, 'Organization must retain at least one owner');
    }
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-role-revoke.v1',
    grant_id: grant.id,
    status: 'REVOKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-organization-revoke-role.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `rosary-orgcmd-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    grant_id: grant.id,
    organization_id: grant.organization_id,
    account_id: grant.account_id,
    role_code: grant.role_code,
    status: 'REVOKED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_organization_role_grants
       SET status='REVOKED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, grant.id),
    database.prepare(
      `INSERT INTO rosary_organization_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_ROLE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getRosaryOrganizationFinanceSummary(database, input, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary organizations are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.organizationId !== 'string' || !ID_PATTERN.test(input.organizationId)) {
    throw new HttpError(404, 'Organization not found');
  }
  if (typeof input?.accountId !== 'string' || !ID_PATTERN.test(input.accountId)) {
    invalid('Account is invalid');
  }
  const org = await database.prepare(
    'SELECT id,status FROM rosary_organizations WHERE id=?'
  ).bind(input.organizationId).first();
  if (!org || org.status !== 'ACTIVE') throw new HttpError(404, 'Organization not found');
  const account = await database.prepare(
    'SELECT id,account_subject FROM rosary_accounts WHERE id=?'
  ).bind(input.accountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary organization authorization required');
  }
  const grantRole = actor.subject === actor.ownerSubject
    ? 'OWNER'
    : await requireOrgGrant(database, input.organizationId, input.accountId, [...FINANCE_ROLES]);
  if (actor.subject !== actor.ownerSubject && !grantRole) {
    throw new HttpError(403, 'Finance role required for organization financial summary');
  }
  const finance = await database.prepare(
    `SELECT organization_id,sandbox_balance_minor,currency,live_payment_executed
     FROM rosary_organization_finance_summaries WHERE organization_id=?`
  ).bind(input.organizationId).first();
  if (!finance) throw new HttpError(404, 'Finance summary not found');
  return {
    organization_id: finance.organization_id,
    sandbox_balance_minor: Number(finance.sandbox_balance_minor),
    currency: finance.currency,
    live_payment_executed: Boolean(Number(finance.live_payment_executed)),
    finance_visible: true,
    viewer_role: grantRole || 'OWNER'
  };
}

export async function listRosaryOrganizationRoleGrants(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary organizations are temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,organization_id,account_id,role_code,status
     FROM rosary_organization_role_grants
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_payment_executed: false,
    finance_visible: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      grant_id: row.id,
      organization_id: row.organization_id,
      account_id: row.account_id,
      role_code: row.role_code,
      status: row.status,
      live_payment_executed: false,
      finance_visible: false
    }))
  };
}