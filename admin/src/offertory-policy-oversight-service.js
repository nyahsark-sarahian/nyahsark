import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const KINDS = new Set([
  'JURISDICTION', 'FEE', 'STATEMENT', 'RETENTION', 'ACCESSIBILITY', 'PROVIDER_OVERSIGHT', 'CHURCH_OVERSIGHT'
]);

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

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory policy oversight is temporarily unavailable');
  }
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_policy_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Policy oversight retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function policyView(row) {
  return {
    policy_id: row.id,
    policy_kind: row.policy_kind,
    public_code: row.public_code,
    title: row.title,
    summary: row.summary,
    jurisdiction_code: row.jurisdiction_code ?? null,
    status: row.status,
    version: Number(row.version),
    live_provider_bound: false,
    accessibility_suite_claimed: false,
    faith_scope: 'CATHOLIC'
  };
}

export async function createOffertoryPolicyRecord(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!KINDS.has(input.policyKind)) invalid('Policy kind is invalid');
  if (typeof input?.publicCode !== 'string' || !CODE_PATTERN.test(input.publicCode) || input.publicCode.length > 80) {
    invalid('Public code is invalid');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 500});
  let jurisdictionCode = null;
  if (input.jurisdictionCode != null && input.jurisdictionCode !== '') {
    jurisdictionCode = textField(input.jurisdictionCode, 'Jurisdiction', {min: 2, max: 16}).toUpperCase();
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-record.v1',
    policy_kind: input.policyKind,
    public_code: input.publicCode,
    title,
    summary,
    jurisdiction_code: jurisdictionCode,
    status: 'DRAFT',
    live_provider_bound: false,
    accessibility_suite_claimed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpol-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpolcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = policyView({
    id,
    policy_kind: input.policyKind,
    public_code: input.publicCode,
    title,
    summary,
    jurisdiction_code: jurisdictionCode,
    status: 'DRAFT',
    version: 1
  });
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_policy_records(
        id,policy_kind,public_code,title,summary,jurisdiction_code,status,version,
        live_provider_bound,accessibility_suite_claimed,content_hash
      ) VALUES(?,?,?,?,?,?, 'DRAFT',1,0,0,?)`
    ).bind(id, input.policyKind, input.publicCode, title, summary, jurisdictionCode, contentHash),
    database.prepare(
      `INSERT INTO offertory_policy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function approveOffertoryPolicyRecord(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.policyId !== 'string' || !ID_PATTERN.test(input.policyId)) invalid('Policy is invalid');
  const row = await database.prepare('SELECT * FROM offertory_policy_records WHERE id=?').bind(input.policyId).first();
  if (!row) throw new HttpError(404, 'Policy not found');
  if (row.status !== 'DRAFT') throw new HttpError(409, 'Only draft policies can be approved');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-approve.v1',
    policy_id: row.id,
    status: 'APPROVED',
    live_provider_bound: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const nextVersion = Number(row.version) + 1;
  const commandId = `offpolcmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    ...policyView({...row, status: 'APPROVED', version: nextVersion}),
    notice: 'Policy approved for local oversight records. Live provider binding stays blocked. Accessibility suite is not claimed without a recorded run.'
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_policy_records
       SET status='APPROVED',version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='DRAFT'`
    ).bind(nextVersion, contentHash, row.id),
    database.prepare(
      `INSERT INTO offertory_policy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function retireOffertoryPolicyRecord(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.policyId !== 'string' || !ID_PATTERN.test(input.policyId)) invalid('Policy is invalid');
  const row = await database.prepare('SELECT * FROM offertory_policy_records WHERE id=?').bind(input.policyId).first();
  if (!row) throw new HttpError(404, 'Policy not found');
  if (row.status === 'RETIRED') throw new HttpError(409, 'Policy is already retired');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-retire.v1',
    policy_id: row.id,
    status: 'RETIRED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-policy-retire-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const nextVersion = Number(row.version) + 1;
  const commandId = `offpolcmd-${(await sha256Hex(`${input.requestId}\nretire`)).slice(0, 32)}`;
  const result = policyView({...row, status: 'RETIRED', version: nextVersion});
  await database.batch([
    database.prepare(
      `UPDATE offertory_policy_records
       SET status='RETIRED',version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status<>'RETIRED'`
    ).bind(nextVersion, contentHash, row.id),
    database.prepare(
      `INSERT INTO offertory_policy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RETIRE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryPolicyRecords(database, {policyKind = ''} = {}) {
  assertDatabase(database);
  let rows;
  if (policyKind) {
    if (!KINDS.has(policyKind)) invalid('Policy kind is invalid');
    rows = await database.prepare(
      `SELECT * FROM offertory_policy_records WHERE policy_kind=? ORDER BY public_code`
    ).bind(policyKind).all();
  } else {
    rows = await database.prepare(
      'SELECT * FROM offertory_policy_records ORDER BY policy_kind,public_code'
    ).all();
  }
  return {
    faith_scope: 'CATHOLIC',
    live_provider_bound: false,
    accessibility_suite_claimed: false,
    items: (rows?.results ?? rows ?? []).map(policyView)
  };
}
