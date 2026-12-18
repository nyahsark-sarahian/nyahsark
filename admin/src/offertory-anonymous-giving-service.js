import {HttpError} from './http.js';
import {createOffertoryDonationIntent} from './offertory-donation-intent-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DONOR_REFERENCE_PATTERN = /^NA-DON-[0-9a-f]{24}$/;
const PUBLIC_PARISH_STATUSES = ['DIRECTORY_VERIFIED', 'GIVING_PENDING', 'GIVING_ELIGIBLE'];
const CONFIRMATION_NOTICE = 'This is an in-app Offertory record only. No email was sent. No payment was attempted.';
const STATEMENT_DISCLAIMER = 'This is not a payment receipt and not tax substantiation. It lists recorded Offertory plans and uncharged donation intents only. No payment was attempted.';

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid('Request is invalid');
  return value;
}

function donorReference(value) {
  if (typeof value !== 'string' || !DONOR_REFERENCE_PATTERN.test(value)) invalid('Donor reference is invalid');
  return value;
}

function statementYear(value) {
  const year = typeof value === 'string' && /^\d{4}$/.test(value) ? Number(value) : value;
  if (!Number.isInteger(year) || year < 2000 || year > 2100) invalid('Statement year is invalid');
  return year;
}

function utcYear(epochSeconds) {
  return new Date(Number(epochSeconds) * 1000).getUTCFullYear();
}

function publicAnonymousIntent(intent, confirmation) {
  return {
    donor_reference: intent.donor_reference,
    intent_id: intent.intent_id,
    parish_id: intent.parish_id,
    fund_id: intent.fund_id,
    amount_cents: intent.amount_cents,
    currency_code: intent.currency_code,
    cadence: intent.cadence,
    status: intent.status,
    visibility: 'ANONYMOUS',
    payment_attempted: false,
    charged: false,
    commerce_checkout: false,
    faith_scope: 'CATHOLIC',
    confirmation_id: confirmation.confirmation_id,
    channel: 'IN_APP',
    email_sent: false,
    live_email: false,
    notice: confirmation.notice,
    idempotent: Boolean(intent.idempotent)
  };
}

async function recordConfirmationOutbox(database, intent, createRequestId) {
  const prior = await database.prepare(
    'SELECT id,result_json FROM offertory_confirmation_outbox WHERE request_id=?'
  ).bind(createRequestId).first();
  if (prior) return {...JSON.parse(prior.result_json), confirmation_id: prior.id, idempotent: true};
  const confirmationId = `offertory-confirm-${(await sha256Hex(`${createRequestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    confirmation_id: confirmationId,
    donor_reference: intent.donor_reference,
    intent_id: intent.intent_id,
    channel: 'IN_APP',
    email_sent: false,
    live_email: false,
    status: 'RECORDED',
    charged: false,
    payment_attempted: false,
    notice: CONFIRMATION_NOTICE,
    faith_scope: 'CATHOLIC'
  };
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-confirmation-outbox.v1',
    request_id: createRequestId,
    intent_id: intent.intent_id,
    donor_reference: intent.donor_reference,
    email_sent: false,
    live_email: false
  }));
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_confirmation_outbox(
          id,intent_id,donor_reference,channel,email_sent,live_email,status,request_id,request_hash,result_json
        ) VALUES(?,?,?,'IN_APP',0,0,'RECORDED',?,?,?)`
      ).bind(confirmationId, intent.intent_id, intent.donor_reference, createRequestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      const existing = await database.prepare(
        'SELECT id,result_json FROM offertory_confirmation_outbox WHERE request_id=? OR intent_id=?'
      ).bind(createRequestId, intent.intent_id).first();
      if (existing) return {...JSON.parse(existing.result_json), confirmation_id: existing.id, idempotent: true};
    }
    throw error;
  }
  return result;
}

export async function createAnonymousOffertoryDonationIntent(database, input) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (input?.donorSubject != null || input?.donor_subject != null) invalid('Anonymous giving does not accept a donor subject');
  const createRequestId = requestId(input?.requestId);
  if (typeof input?.fundId !== 'string' || !ID_PATTERN.test(input.fundId)) invalid('Fund is invalid');
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents < 100 || input.amountCents > 100_000_000) {
    invalid('Donation amount is invalid');
  }
  const donorSubject = `anon-${(await sha256Hex(`nyahsark.offertory-anonymous-subject.v1\n${createRequestId}`)).slice(0, 24)}`;
  const created = await createOffertoryDonationIntent(database, {
    requestId: createRequestId,
    fundId: input.fundId,
    amountCents: input.amountCents,
    donorSubject,
    visibility: 'ANONYMOUS'
  }, {
    subject: donorSubject,
    ownerSubject: 'offertory-anonymous-owner'
  });
  const confirmation = await recordConfirmationOutbox(database, created, createRequestId);
  return publicAnonymousIntent(created, confirmation);
}

export async function getPublicDonationConfirmation(database, reference) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  const donorRef = donorReference(reference);
  const row = await database.prepare(
    `SELECT o.id,o.donor_reference,o.intent_id,o.channel,o.email_sent,o.live_email,o.status,o.result_json,
            i.amount_cents,i.currency_code,i.cadence,i.parish_id,i.fund_id,i.status AS intent_status
     FROM offertory_confirmation_outbox o
     JOIN offertory_donation_intents i ON i.id=o.intent_id
     WHERE o.donor_reference=?`
  ).bind(donorRef).first();
  if (!row) throw new HttpError(404, 'Confirmation not found');
  const stored = JSON.parse(row.result_json);
  return {
    confirmation_id: row.id,
    donor_reference: row.donor_reference,
    intent_id: row.intent_id,
    parish_id: row.parish_id,
    fund_id: row.fund_id,
    amount_cents: Number(row.amount_cents),
    currency_code: row.currency_code,
    cadence: row.cadence,
    status: stored.status || row.status,
    intent_status: row.intent_status,
    channel: 'IN_APP',
    email_sent: false,
    live_email: false,
    payment_attempted: false,
    charged: false,
    commerce_checkout: false,
    notice: stored.notice || CONFIRMATION_NOTICE,
    faith_scope: 'CATHOLIC'
  };
}

export async function getAnnualContributionStatement(database, reference, yearValue) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  const donorRef = donorReference(reference);
  const year = statementYear(yearValue);
  const prior = await database.prepare(
    'SELECT id,result_json FROM offertory_annual_statements WHERE donor_reference=? AND statement_year=?'
  ).bind(donorRef, year).first();
  if (prior) return {...JSON.parse(prior.result_json), statement_id: prior.id, idempotent: true};
  const rows = await database.prepare(
    `SELECT id,parish_id,fund_id,amount_cents,currency_code,cadence,status,created_at
     FROM offertory_donation_intents
     WHERE donor_reference=?
     ORDER BY created_at ASC,id ASC`
  ).bind(donorRef).all();
  const all = rows?.results ?? rows ?? [];
  if (!all.length) throw new HttpError(404, 'Statement not found');
  const items = all.filter((row) => utcYear(row.created_at) === year).map((row) => ({
    kind: 'DONATION_INTENT',
    intent_id: row.id,
    parish_id: row.parish_id,
    fund_id: row.fund_id,
    amount_cents: Number(row.amount_cents),
    currency_code: row.currency_code,
    cadence: row.cadence,
    status: row.status,
    charged: false,
    payment_attempted: false,
    created_at: Number(row.created_at)
  }));
  if (!items.length) throw new HttpError(404, 'Statement not found');
  const requestIdValue = `off-stmt-${(await sha256Hex(`nyahsark.offertory-annual-statement.v1\n${donorRef}\n${year}`)).slice(0, 32)}`;
  const statementId = `offertory-stmt-${(await sha256Hex(requestIdValue)).slice(0, 32)}`;
  const recordedAmountCents = items.reduce((sum, item) => sum + item.amount_cents, 0);
  const result = {
    statement_id: statementId,
    donor_reference: donorRef,
    statement_year: year,
    is_payment_receipt: false,
    is_tax_substantiation: false,
    charged: false,
    payment_attempted: false,
    disclaimer: STATEMENT_DISCLAIMER,
    intent_count: items.length,
    recorded_amount_cents: recordedAmountCents,
    currency_code: 'USD',
    items,
    faith_scope: 'CATHOLIC'
  };
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-annual-statement.v1',
    donor_reference: donorRef,
    statement_year: year,
    recorded_amount_cents: recordedAmountCents,
    intent_count: items.length
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-annual-statement-create.v1',
    request_id: requestIdValue,
    content_hash: contentHash
  }));
  result.content_hash = contentHash;
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_annual_statements(
          id,donor_reference,statement_year,is_payment_receipt,is_tax_substantiation,disclaimer,
          content_hash,request_id,request_hash,result_json
        ) VALUES(?,?,?,0,0,?,?,?,?,?)`
      ).bind(statementId, donorRef, year, STATEMENT_DISCLAIMER, contentHash, requestIdValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      const existing = await database.prepare(
        'SELECT id,result_json FROM offertory_annual_statements WHERE donor_reference=? AND statement_year=?'
      ).bind(donorRef, year).first();
      if (existing) return {...JSON.parse(existing.result_json), statement_id: existing.id, idempotent: true};
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listAnnualContributionStatements(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT s.id,s.donor_reference,s.statement_year,s.is_payment_receipt,s.is_tax_substantiation,s.disclaimer
     FROM offertory_annual_statements s
     JOIN offertory_donation_intents i ON i.donor_reference=s.donor_reference
     WHERE i.donor_subject=?
     ORDER BY s.created_at DESC,s.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      statement_id: row.id,
      donor_reference: row.donor_reference,
      statement_year: Number(row.statement_year),
      disclaimer: row.disclaimer,
      status: Number(row.is_payment_receipt) === 0 ? 'RECORDED' : 'RECEIPT',
      is_payment_receipt: Number(row.is_payment_receipt) === 1,
      is_tax_substantiation: Number(row.is_tax_substantiation) === 1
    }))
  };
}

export async function listPublicOffertoryFunds(database, slug) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) throw new HttpError(404, 'Parish not found');
  const parish = await database.prepare(
    `SELECT id,public_slug,display_name,directory_status,giving_eligible
     FROM offertory_parishes
     WHERE public_slug=? AND directory_status IN (${PUBLIC_PARISH_STATUSES.map(() => '?').join(',')})`
  ).bind(slug, ...PUBLIC_PARISH_STATUSES).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status !== 'GIVING_ELIGIBLE' || parish.giving_eligible !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  const rows = await database.prepare(
    `SELECT id,public_code,display_name,status FROM offertory_funds
     WHERE parish_id=? AND status='ACTIVE'
     ORDER BY public_code ASC,id ASC`
  ).bind(parish.id).all();
  return {
    parish_slug: parish.public_slug,
    parish_name: parish.display_name,
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map((row) => ({
      fund_id: row.id,
      public_code: row.public_code,
      display_name: row.display_name,
      status: row.status
    }))
  };
}
