import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function requireActiveMembership(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_reunion_expense_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family reunion expense retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function equitableShares(totalCents, subjects) {
  const sorted = [...subjects].sort();
  const n = sorted.length;
  const base = Math.floor(totalCents / n);
  let remainder = totalCents - (base * n);
  return sorted.map((accountSubject) => {
    const share = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return {account_subject: accountSubject, share_cents: share};
  });
}

export async function recordFamilyReunionExpense(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunion expenses are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reunionId !== 'string' || !ID_PATTERN.test(input.reunionId)) invalid('Reunion is invalid');
  if (!Number.isSafeInteger(input?.amountCents) || input.amountCents < 1 || input.amountCents > 100000000) {
    invalid('Amount is invalid');
  }
  if (typeof input?.currencyCode !== 'string' || !CURRENCY_PATTERN.test(input.currencyCode)) invalid('Currency is invalid');
  const recorder = subject(input.recordedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== recorder) {
    throw new HttpError(403, 'Family reunion expense authorization required');
  }
  const reunion = await database.prepare(
    `SELECT id,family_id,status FROM family_reunions WHERE id=?`
  ).bind(input.reunionId).first();
  if (!reunion || reunion.status === 'CANCELLED') throw new HttpError(404, 'Family reunion not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, reunion.family_id, recorder);
  const label = textField(input.label, 'Expense label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-expense.v1',
    reunion_id: reunion.id,
    family_id: reunion.family_id,
    recorded_by_subject: recorder,
    label,
    amount_cents: input.amountCents,
    currency_code: input.currencyCode,
    status: 'RECORDED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-expense-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const expenseId = `fam-exp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-expcmd-${(await sha256Hex(`${input.requestId}\nrecord`)).slice(0, 32)}`;
  const result = {
    expense_id: expenseId,
    reunion_id: reunion.id,
    family_id: reunion.family_id,
    recorded_by_subject: recorder,
    label,
    amount_cents: input.amountCents,
    currency_code: input.currencyCode,
    status: 'RECORDED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_reunion_expenses(
        id,reunion_id,family_id,recorded_by_subject,label,amount_cents,currency_code,status,content_hash
      ) VALUES(?,?,?,?,?,?,?,'RECORDED',?)`
    ).bind(expenseId, reunion.id, reunion.family_id, recorder, label, input.amountCents, input.currencyCode, contentHash),
    database.prepare(
      `INSERT INTO family_reunion_expense_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'RECORD_EXPENSE',?)`
    ).bind(commandId, reunion.family_id, reunion.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function distributeFamilyReunionExpense(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family reunion expenses are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.expenseId !== 'string' || !ID_PATTERN.test(input.expenseId)) invalid('Expense is invalid');
  const actorSubject = subject(actor.subject);
  const earlyReplay = await database.prepare(
    'SELECT request_hash,result_json FROM family_reunion_expense_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (earlyReplay) {
    const parsed = JSON.parse(earlyReplay.result_json);
    const expectedHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.family-reunion-expense-distribute-cmd.v1',
      request_id: input.requestId,
      content_hash: parsed.content_hash,
      actor: actor.subject
    }));
    if (earlyReplay.request_hash !== expectedHash) {
      throw new HttpError(409, 'Family reunion expense retry conflicts with the original request');
    }
    return {...parsed, idempotent: true};
  }
  const expense = await database.prepare(
    `SELECT id,reunion_id,family_id,amount_cents,currency_code,status,label FROM family_reunion_expenses WHERE id=?`
  ).bind(input.expenseId).first();
  if (!expense || expense.status === 'CANCELLED') throw new HttpError(404, 'Family reunion expense not found');
  if (expense.status === 'DISTRIBUTED') throw new HttpError(409, 'Family reunion expense already distributed');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, expense.family_id, actorSubject);
  const rsvps = await database.prepare(
    `SELECT account_subject FROM family_reunion_rsvps WHERE reunion_id=? AND response='YES' ORDER BY account_subject`
  ).bind(expense.reunion_id).all();
  const subjects = (rsvps?.results || []).map((row) => row.account_subject);
  if (!subjects.length) invalid('At least one YES RSVP is required to distribute expenses');
  const shares = equitableShares(expense.amount_cents, subjects);
  const shareSum = shares.reduce((sum, row) => sum + row.share_cents, 0);
  if (shareSum !== expense.amount_cents) invalid('Expense share total must equal the recorded amount');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-expense-distribute.v1',
    expense_id: expense.id,
    reunion_id: expense.reunion_id,
    amount_cents: expense.amount_cents,
    currency_code: expense.currency_code,
    shares
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-reunion-expense-distribute-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const commandId = `fam-expcmd-${(await sha256Hex(`${input.requestId}\ndistribute`)).slice(0, 32)}`;
  const result = {
    expense_id: expense.id,
    reunion_id: expense.reunion_id,
    family_id: expense.family_id,
    label: expense.label,
    amount_cents: expense.amount_cents,
    currency_code: expense.currency_code,
    status: 'DISTRIBUTED',
    shares,
    content_hash: contentHash
  };
  const statements = [
    database.prepare(
      `UPDATE family_reunion_expenses SET status='DISTRIBUTED',content_hash=? WHERE id=? AND status='RECORDED'`
    ).bind(contentHash, expense.id),
    database.prepare(
      `INSERT INTO family_reunion_expense_commands(id,family_id,reunion_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'DISTRIBUTE_EXPENSE',?)`
    ).bind(commandId, expense.family_id, expense.reunion_id, input.requestId, requestHash, JSON.stringify(result))
  ];
  for (const share of shares) {
    const shareId = `fam-shr-${(await sha256Hex(`${expense.id}\n${share.account_subject}`)).slice(0, 32)}`;
    const shareHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.family-reunion-expense-share.v1',
      expense_id: expense.id,
      account_subject: share.account_subject,
      share_cents: share.share_cents
    }));
    statements.push(database.prepare(
      `INSERT INTO family_reunion_expense_shares(
        id,expense_id,reunion_id,account_subject,share_cents,content_hash
      ) VALUES(?,?,?,?,?,?)`
    ).bind(shareId, expense.id, expense.reunion_id, share.account_subject, share.share_cents, shareHash));
  }
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function listFamilyReunionExpenses(database, reunionId) {
  if (!database?.prepare) throw new HttpError(503, 'Family reunion expenses are temporarily unavailable');
  if (typeof reunionId !== 'string' || !ID_PATTERN.test(reunionId)) invalid('Reunion is invalid');
  const expenses = await database.prepare(
    `SELECT id AS expense_id,reunion_id,family_id,label,amount_cents,currency_code,status,content_hash,created_at
     FROM family_reunion_expenses WHERE reunion_id=? ORDER BY created_at DESC,id`
  ).bind(reunionId).all();
  return {items: expenses?.results || []};
}
