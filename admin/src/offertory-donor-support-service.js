import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CATEGORIES = new Set(['RECEIPT_CORRECTION', 'CONSENT_DATA_REQUEST', 'COMPLAINT', 'GENERAL']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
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

function requireActor(actor, accountSubject) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
}

function assertCatholicScope(input) {
  if (input?.storefrontKey != null && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Offertory donor support is Catholic-only');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_donor_support_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Donor support retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openOffertoryDonorSupportCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory donor support is temporarily unavailable');
  }
  assertCatholicScope(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!CATEGORIES.has(input.category)) invalid('Support category is invalid');
  if (input.eraseFinancialRecord === true) {
    throw new HttpError(409, 'Financial records cannot be erased through donor support');
  }
  const accountSubject = subject(input.accountSubject || actor?.subject);
  requireActor(actor, accountSubject);
  const subjectSummary = textField(input.subjectSummary, 'Subject summary', {min: 4, max: 160});
  const detailsSummary = textField(input.detailsSummary, 'Details summary', {min: 1, max: 800});
  const donationReference = input.donationReference == null || input.donationReference === ''
    ? null
    : textField(input.donationReference, 'Donation reference', {min: 8, max: 80});
  const receiptVersion = input.receiptVersion == null
    ? null
    : (() => {
      if (!Number.isInteger(input.receiptVersion) || input.receiptVersion < 1) invalid('Receipt version is invalid');
      return input.receiptVersion;
    })();
  if (input.category === 'RECEIPT_CORRECTION' && (donationReference == null || receiptVersion == null)) {
    invalid('Receipt correction requires donation reference and receipt version');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-case.v1',
    account_subject: accountSubject,
    category: input.category,
    subject_summary: subjectSummary,
    details_summary: detailsSummary,
    donation_reference: donationReference,
    receipt_version: receiptVersion,
    status: 'OPEN',
    financial_record_erased: false,
    faith_scope: 'CATHOLIC',
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const caseId = `offsup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offsupcmd-${(await sha256Hex(`${input.requestId}\nopen`)).slice(0, 32)}`;
  const result = {
    case_id: caseId,
    account_subject: accountSubject,
    category: input.category,
    subject_summary: subjectSummary,
    details_summary: detailsSummary,
    donation_reference: donationReference,
    receipt_version: receiptVersion,
    status: 'OPEN',
    financial_record_erased: false,
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    notice: 'Catholic Offertory support case opened. Staff follow-up stays in-app. Live email stays off. Financial records are not erased.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_donor_support_cases(
        id,account_subject,category,subject_summary,details_summary,status,
        donation_reference,receipt_version,financial_record_erased,content_hash
      ) VALUES(?,?,?,?,?,'OPEN',?,?,0,?)`
    ).bind(
      caseId, accountSubject, input.category, subjectSummary, detailsSummary,
      donationReference, receiptVersion, contentHash
    ),
    database.prepare(
      `INSERT INTO offertory_donor_support_commands(
        id,case_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'OPEN_CASE',?)`
    ).bind(commandId, caseId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getOffertoryDonorSupportCase(database, input, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory donor support is temporarily unavailable');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  const accountSubject = subject(input.accountSubject || actor?.subject);
  requireActor(actor, accountSubject);
  const supportCase = await database.prepare(
    `SELECT id,account_subject,category,subject_summary,details_summary,status,donation_reference,
            receipt_version,financial_record_erased,live_email_sent,created_at,updated_at
     FROM offertory_donor_support_cases WHERE id=? AND account_subject=?`
  ).bind(input.caseId, accountSubject).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  const messages = await database.prepare(
    `SELECT id,author_role,body_summary,created_at
     FROM offertory_donor_support_messages WHERE case_id=?
     ORDER BY created_at ASC,id ASC`
  ).bind(supportCase.id).all();
  return {
    case_id: supportCase.id,
    account_subject: supportCase.account_subject,
    category: supportCase.category,
    subject_summary: supportCase.subject_summary,
    details_summary: supportCase.details_summary,
    status: supportCase.status,
    donation_reference: supportCase.donation_reference,
    receipt_version: supportCase.receipt_version == null ? null : Number(supportCase.receipt_version),
    financial_record_erased: false,
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    created_at: Number(supportCase.created_at),
    updated_at: Number(supportCase.updated_at),
    messages: (messages?.results ?? messages ?? []).map((row) => ({
      message_id: row.id,
      author_role: row.author_role,
      body_summary: row.body_summary,
      created_at: Number(row.created_at)
    }))
  };
}

export async function addOffertoryDonorSupportMessage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory donor support is temporarily unavailable');
  }
  assertCatholicScope(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  const accountSubject = subject(input.accountSubject || actor?.subject);
  requireActor(actor, accountSubject);
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const supportCase = await database.prepare(
    `SELECT id,status FROM offertory_donor_support_cases WHERE id=? AND account_subject=?`
  ).bind(input.caseId, accountSubject).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (supportCase.status === 'CLOSED' || supportCase.status === 'RESOLVED') {
    throw new HttpError(409, 'Closed or resolved cases cannot accept messages');
  }
  const authorRole = actor.subject === actor.ownerSubject && actor.subject !== accountSubject
    ? 'STAFF'
    : 'DONOR';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-message.v1',
    case_id: supportCase.id,
    author_role: authorRole,
    body_summary: body
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-message-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const messageId = `offsupmsg-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `offsupcmd-${(await sha256Hex(`${input.requestId}\nmsg`)).slice(0, 32)}`;
  const result = {
    message_id: messageId,
    case_id: supportCase.id,
    author_role: authorRole,
    body_summary: body,
    live_email_sent: false,
    financial_record_erased: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_donor_support_messages(id,case_id,author_role,body_summary)
       VALUES(?,?,?,?)`
    ).bind(messageId, supportCase.id, authorRole, body),
    database.prepare(
      `UPDATE offertory_donor_support_cases SET updated_at=unixepoch() WHERE id=?`
    ).bind(supportCase.id),
    database.prepare(
      `INSERT INTO offertory_donor_support_commands(
        id,case_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'ADD_MESSAGE',?)`
    ).bind(commandId, supportCase.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function resolveOffertoryDonorSupportCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory donor support is temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  if (input.eraseFinancialRecord === true) {
    throw new HttpError(409, 'Financial records cannot be erased through donor support');
  }
  const supportCase = await database.prepare(
    `SELECT id,account_subject,status,receipt_version FROM offertory_donor_support_cases WHERE id=?`
  ).bind(input.caseId).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (supportCase.status === 'CLOSED' || supportCase.status === 'RESOLVED') {
    throw new HttpError(409, 'Support case is already resolved');
  }
  const resolutionSummary = textField(input.resolutionSummary, 'Resolution summary', {min: 1, max: 400});
  const correctedReceiptVersion = input.correctedReceiptVersion == null
    ? supportCase.receipt_version
    : (() => {
      if (!Number.isInteger(input.correctedReceiptVersion) || input.correctedReceiptVersion < 1) {
        invalid('Corrected receipt version is invalid');
      }
      return input.correctedReceiptVersion;
    })();
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-resolve.v1',
    case_id: supportCase.id,
    status: 'RESOLVED',
    resolution_summary: resolutionSummary,
    receipt_version: correctedReceiptVersion,
    financial_record_erased: false,
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donor-support-resolve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `offsupcmd-${(await sha256Hex(`${input.requestId}\nresolve`)).slice(0, 32)}`;
  const result = {
    case_id: supportCase.id,
    status: 'RESOLVED',
    resolution_summary: resolutionSummary,
    receipt_version: correctedReceiptVersion == null ? null : Number(correctedReceiptVersion),
    financial_record_erased: false,
    live_email_sent: false,
    notice: 'Support case resolved without erasing financial records. Live email stays off.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_donor_support_cases
       SET status='RESOLVED',receipt_version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(correctedReceiptVersion, contentHash, supportCase.id),
    database.prepare(
      `INSERT INTO offertory_donor_support_commands(
        id,case_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'RESOLVE_CASE',?)`
    ).bind(commandId, supportCase.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryDonorSupportCases(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory donor support is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,account_subject,category,subject_summary,details_summary,status,donation_reference,financial_record_erased,live_email_sent
     FROM offertory_donor_support_cases
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    financial_record_erased: false,
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      case_id: row.id,
      account_subject: row.account_subject,
      category: row.category,
      subject_summary: row.subject_summary,
      details_summary: row.details_summary,
      status: row.status,
      donation_reference: row.donation_reference,
      financial_record_erased: Number(row.financial_record_erased) === 1,
      live_email_sent: Number(row.live_email_sent) === 1
    }))
  };
}
