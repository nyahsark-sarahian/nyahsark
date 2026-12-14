import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Donor subject is invalid');
  return value;
}

export async function createOffertoryFund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  const publicCode = textField(input.publicCode, 'Fund code', {min: 2, max: 40}).toLowerCase();
  if (!CODE_PATTERN.test(publicCode)) invalid('Fund code is invalid');
  const displayName = textField(input.displayName, 'Fund name', {min: 1, max: 160});
  const parish = await database.prepare(
    `SELECT id,directory_status,giving_eligible FROM offertory_parishes WHERE id=?`
  ).bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status !== 'GIVING_ELIGIBLE' || parish.giving_eligible !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-fund.v1',
    parish_id: input.parishId,
    public_code: publicCode,
    display_name: displayName,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-fund-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_donation_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Offertory fund retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-fund-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offertory-dcmd-${(await sha256Hex(`${input.requestId}\nfund`)).slice(0, 32)}`;
  const result = {
    fund_id: id,
    parish_id: input.parishId,
    public_code: publicCode,
    display_name: displayName,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_funds(id,parish_id,public_code,display_name,status,content_hash)
         VALUES(?,?,?,?,'ACTIVE',?)`
      ).bind(id, input.parishId, publicCode, displayName, contentHash),
      database.prepare(
        `INSERT INTO offertory_donation_commands(id,intent_id,fund_id,request_id,request_hash,action,result_json)
         VALUES(?,NULL,?,?,?,'CREATE_FUND',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Fund code already exists for this parish');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createOffertoryDonationIntent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.fundId !== 'string' || !ID_PATTERN.test(input.fundId)) invalid('Fund is invalid');
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents < 100 || input.amountCents > 100_000_000) {
    invalid('Donation amount is invalid');
  }
  const visibility = input.visibility === 'ANONYMOUS' ? 'ANONYMOUS' : 'NAMED';
  const donorSubject = subject(input.donorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== donorSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const fund = await database.prepare(
    `SELECT f.id,f.parish_id,f.status,p.directory_status,p.giving_eligible
     FROM offertory_funds f
     JOIN offertory_parishes p ON p.id=f.parish_id
     WHERE f.id=?`
  ).bind(input.fundId).first();
  if (!fund) throw new HttpError(404, 'Fund not found');
  if (fund.status !== 'ACTIVE') throw new HttpError(409, 'Fund is not active');
  if (fund.directory_status !== 'GIVING_ELIGIBLE' || fund.giving_eligible !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  const donorReference = `NA-DON-${(await sha256Hex(`nyahsark.offertory-donor-reference.v1\n${input.requestId}`)).slice(0, 24)}`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-intent.v1',
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    donor_subject: donorSubject,
    donor_reference: donorReference,
    visibility,
    amount_cents: input.amountCents,
    currency_code: 'USD',
    cadence: 'ONE_TIME',
    status: 'INTENT_RECORDED',
    payment_attempted: false,
    commerce_checkout: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-intent-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_donation_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Donation intent retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-intent-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offertory-dcmd-${(await sha256Hex(`${input.requestId}\nintent`)).slice(0, 32)}`;
  const result = {
    intent_id: id,
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    donor_subject: donorSubject,
    donor_reference: donorReference,
    visibility,
    amount_cents: input.amountCents,
    currency_code: 'USD',
    cadence: 'ONE_TIME',
    status: 'INTENT_RECORDED',
    payment_attempted: false,
    charged: false,
    commerce_checkout: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_donation_intents(
        id,parish_id,fund_id,donor_subject,donor_reference,visibility,amount_cents,currency_code,cadence,status,
        payment_attempted,commerce_checkout,content_hash
      ) VALUES(?,?,?,?,?,?,?,'USD','ONE_TIME','INTENT_RECORDED',0,0,?)`
    ).bind(id, fund.parish_id, input.fundId, donorSubject, donorReference, visibility, input.amountCents, contentHash),
    database.prepare(
      `INSERT INTO offertory_donation_commands(id,intent_id,fund_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE_INTENT',?)`
    ).bind(commandId, id, input.fundId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryDonationIntents(database, donorSubject) {
  const subjectValue = subject(donorSubject);
  const rows = await database.prepare(
    `SELECT id,parish_id,fund_id,donor_reference,visibility,amount_cents,currency_code,cadence,status,
            payment_attempted,commerce_checkout,created_at
     FROM offertory_donation_intents
     WHERE donor_subject=?
     ORDER BY created_at DESC,id ASC`
  ).bind(subjectValue).all();
  return {
    donor_subject: subjectValue,
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map((row) => ({
      intent_id: row.id,
      parish_id: row.parish_id,
      fund_id: row.fund_id,
      donor_reference: row.donor_reference,
      visibility: row.visibility,
      amount_cents: Number(row.amount_cents),
      currency_code: row.currency_code,
      cadence: row.cadence,
      status: row.status,
      payment_attempted: Number(row.payment_attempted) === 1,
      charged: false,
      commerce_checkout: Number(row.commerce_checkout) === 1,
      created_at: Number(row.created_at)
    }))
  };
}

async function priorDonationCommand(database, requestId, requestHash, conflictMessage) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_donation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, conflictMessage);
  return {...JSON.parse(prior.result_json), idempotent: true};
}

// OFF-34: closed/retired funds refuse new intents; audited close command.
export async function closeOffertoryFund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.fundId !== 'string' || !ID_PATTERN.test(input.fundId)) invalid('Fund is invalid');
  const fund = await database.prepare(
    'SELECT id,parish_id,public_code,display_name,status FROM offertory_funds WHERE id=?'
  ).bind(input.fundId).first();
  if (!fund) throw new HttpError(404, 'Fund not found');
  if (fund.status === 'RETIRED') throw new HttpError(409, 'Fund is already closed');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-fund-close.v1',
    fund_id: fund.id,
    parish_id: fund.parish_id,
    status: 'RETIRED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-fund-close-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorDonationCommand(
    database, input.requestId, requestHash, 'Fund close retry conflicts with the original request'
  );
  if (replay) return replay;
  const commandId = `offertory-dcmd-${(await sha256Hex(`${input.requestId}\nclose-fund`)).slice(0, 32)}`;
  const result = {
    fund_id: fund.id,
    parish_id: fund.parish_id,
    public_code: fund.public_code,
    display_name: fund.display_name,
    status: 'RETIRED',
    closed: true,
    new_intents_blocked: true,
    faith_scope: 'CATHOLIC',
    notice: 'Fund closed. New donation intents are blocked. Existing intents are retained.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_funds SET status='RETIRED',content_hash=? WHERE id=? AND status<>'RETIRED'`
    ).bind(contentHash, fund.id),
    database.prepare(
      `INSERT INTO offertory_donation_commands(id,intent_id,fund_id,request_id,request_hash,action,result_json)
       VALUES(?,NULL,?,?,?,'CLOSE_FUND',?)`
    ).bind(commandId, fund.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

// OFF-34: scoped pledge/received report — anonymized aggregates only; received stays 0.
export async function getOffertoryParishFinanceReport(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (input.includeDonorSubjects === true) {
    throw new HttpError(409, 'Parish finance reports must remain anonymized');
  }
  const parish = await database.prepare(
    'SELECT id,display_name,directory_status FROM offertory_parishes WHERE id=?'
  ).bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const funds = await database.prepare(
    `SELECT id,public_code,display_name,status FROM offertory_funds WHERE parish_id=? ORDER BY public_code ASC`
  ).bind(input.parishId).all();
  const fundRows = funds?.results ?? funds ?? [];
  const items = [];
  let pledgedTotal = 0;
  let intentTotal = 0;
  for (const fund of fundRows) {
    const totals = await database.prepare(
      `SELECT COALESCE(SUM(amount_cents),0) AS pledged_cents,COUNT(*) AS intent_count
       FROM offertory_donation_intents
       WHERE fund_id=? AND parish_id=? AND status='INTENT_RECORDED'`
    ).bind(fund.id, input.parishId).first();
    const pledged = Number(totals?.pledged_cents ?? 0);
    const intents = Number(totals?.intent_count ?? 0);
    pledgedTotal += pledged;
    intentTotal += intents;
    items.push({
      fund_id: fund.id,
      public_code: fund.public_code,
      display_name: fund.display_name,
      status: fund.status,
      pledged_cents: pledged,
      intent_count: intents,
      received_cents: 0,
      received_basis: 'NO_PAYMENTS_PROCESSED',
      closed: fund.status === 'RETIRED' || fund.status === 'SUSPENDED'
    });
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-finance-report.v1',
    parish_id: parish.id,
    pledged_cents: pledgedTotal,
    intent_count: intentTotal,
    received_cents: 0,
    anonymized: true,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-finance-report-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorDonationCommand(
    database, input.requestId, requestHash, 'Finance report retry conflicts with the original request'
  );
  if (replay) return replay;
  const commandId = `offertory-dcmd-${(await sha256Hex(`${input.requestId}\nfinance-report`)).slice(0, 32)}`;
  const result = {
    parish_id: parish.id,
    parish_name: parish.display_name,
    directory_status: parish.directory_status,
    pledged_cents: pledgedTotal,
    intent_count: intentTotal,
    received_cents: 0,
    received_basis: 'NO_PAYMENTS_PROCESSED',
    anonymized: true,
    donor_subjects_included: false,
    faith_scope: 'CATHOLIC',
    funds: items,
    notice: 'Scoped anonymized pledge report. Received stays 0 until payments are authorized.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_donation_commands(id,intent_id,fund_id,request_id,request_hash,action,result_json)
       VALUES(?,NULL,NULL,?,?,'PARISH_FINANCE_REPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
