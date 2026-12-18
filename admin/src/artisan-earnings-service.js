import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const AGREEMENT_TYPES = new Set(['EMPLOYMENT', 'INDEPENDENT_PURCHASE', 'CONSIGNMENT', 'LICENSE']);
const SOURCE_TYPES = new Set(['TIME', 'SALE', 'ADJUSTMENT', 'BONUS', 'REIMBURSEMENT']);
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

export async function createArtisanAgreement(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (!AGREEMENT_TYPES.has(input.agreementType)) invalid('Agreement type is invalid');
  const label = textField(input.label, 'Agreement label', {min: 1, max: 160});
  const currency = textField(input.currency || 'USD', 'Currency', {min: 3, max: 3}).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) invalid('Currency is invalid');
  if (input.rateCents != null && (!Number.isSafeInteger(input.rateCents) || input.rateCents < 0 || input.rateCents > 100_000_000)) {
    invalid('Rate is invalid');
  }
  if (!Number.isSafeInteger(input.effectiveFrom) || input.effectiveFrom < 0) invalid('Effective date is invalid');
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-agreement.v1',
    participant_id: input.participantId,
    agreement_type: input.agreementType,
    label,
    currency,
    rate_cents: input.rateCents ?? null,
    effective_from: input.effectiveFrom
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-agreement-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_agreement_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan agreement retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-agr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-acmd-${(await sha256Hex(`${input.requestId}\nagreement`)).slice(0, 32)}`;
  const result = {
    agreement_id: id,
    participant_id: input.participantId,
    agreement_type: input.agreementType,
    label,
    currency,
    rate_cents: input.rateCents ?? null,
    effective_from: input.effectiveFrom,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_agreements(
        id,participant_id,agreement_type,label,currency,rate_cents,effective_from,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,?)`
    ).bind(id, input.participantId, input.agreementType, label, currency, input.rateCents ?? null, input.effectiveFrom, contentHash),
    database.prepare(
      `INSERT INTO artisan_agreement_commands(id,agreement_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanAgreements(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,participant_id,agreement_type,label,currency,rate_cents,effective_from
     FROM artisan_agreements
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_payroll: false,
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      agreement_id: row.id,
      participant_id: row.participant_id,
      agreement_type: row.agreement_type,
      label: row.label,
      currency: row.currency,
      rate_cents: row.rate_cents == null ? null : Number(row.rate_cents),
      effective_from: Number(row.effective_from),
      live_payroll: false,
      payment_executed: false
    }))
  };
}

export async function createArtisanEarningsEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (typeof input?.agreementId !== 'string' || !ID_PATTERN.test(input.agreementId)) invalid('Agreement is invalid');
  if (!SOURCE_TYPES.has(input.sourceType)) invalid('Source type is invalid');
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents < -100_000_000 || input.amountCents > 100_000_000) {
    invalid('Amount is invalid');
  }
  const plainStatus = textField(input.plainStatus || 'Pending review. Not paid yet.', 'Plain status', {min: 1, max: 200});
  const agreement = await database.prepare(
    'SELECT id,participant_id,currency,agreement_type FROM artisan_agreements WHERE id=? AND participant_id=?'
  ).bind(input.agreementId, input.participantId).first();
  if (!agreement) throw new HttpError(404, 'Agreement not found');
  const sourceId = input.sourceId == null || input.sourceId === '' ? null : textField(input.sourceId, 'Source identifier', {min: 8, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings.v1',
    participant_id: input.participantId,
    agreement_id: input.agreementId,
    agreement_type: agreement.agreement_type,
    source_type: input.sourceType,
    source_id: sourceId,
    amount_cents: input.amountCents,
    currency: agreement.currency,
    status: 'PENDING',
    plain_status: plainStatus
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_earnings_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan earnings retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-earn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ecmd-${(await sha256Hex(`${input.requestId}\nearnings`)).slice(0, 32)}`;
  const result = {
    earnings_id: id,
    participant_id: input.participantId,
    agreement_id: input.agreementId,
    agreement_type: agreement.agreement_type,
    source_type: input.sourceType,
    source_id: sourceId,
    amount_cents: input.amountCents,
    currency: agreement.currency,
    status: 'PENDING',
    plain_status: plainStatus,
    verified_paid: false,
    content_version: 1,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_earnings_entries(
          id,participant_id,agreement_id,source_type,source_id,amount_cents,currency,status,plain_status,content_version,content_hash
        ) VALUES(?,?,?,?,?,?,?,'PENDING',?,1,?)`
      ).bind(id, input.participantId, input.agreementId, input.sourceType, sourceId, input.amountCents, agreement.currency, plainStatus, contentHash),
      database.prepare(
        `INSERT INTO artisan_earnings_commands(id,earnings_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?, 'CREATE',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Earnings source already recorded', {code: 'ARTISAN_EARNINGS_DUPLICATE'});
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listArtisanEarnings(database, participantId) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const rows = await database.prepare(
    `SELECT e.id,e.participant_id,e.agreement_id,a.agreement_type,e.source_type,e.source_id,e.amount_cents,e.currency,
            e.status,e.plain_status,e.created_at
     FROM artisan_earnings_entries e
     JOIN artisan_agreements a ON a.id=e.agreement_id
     WHERE e.participant_id=? AND e.status<>'VOID'
     ORDER BY e.created_at DESC,e.id DESC`
  ).bind(participantId).all();
  const items = (rows?.results ?? rows ?? []).map((row) => ({
    earnings_id: row.id,
    participant_id: row.participant_id,
    agreement_id: row.agreement_id,
    agreement_type: row.agreement_type,
    source_type: row.source_type,
    source_id: row.source_id,
    amount_cents: Number(row.amount_cents),
    currency: row.currency,
    status: row.status,
    plain_status: row.plain_status,
    verified_paid: row.status === 'PAID',
    created_at: Number(row.created_at)
  }));
  return {items};
}

export async function getArtisanEarningsEntry(database, earningsId, actor = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof earningsId !== 'string' || !ID_PATTERN.test(earningsId)) invalid('Earnings entry is invalid');
  const row = await database.prepare(
    `SELECT e.id,e.participant_id,e.agreement_id,a.agreement_type,e.source_type,e.source_id,e.amount_cents,e.currency,
            e.status,e.plain_status,e.created_at,p.account_subject
     FROM artisan_earnings_entries e
     JOIN artisan_agreements a ON a.id=e.agreement_id
     JOIN artisan_participants p ON p.id=e.participant_id
     WHERE e.id=? AND e.status<>'VOID'`
  ).bind(earningsId).first();
  if (!row) throw new HttpError(404, 'Earnings entry not found');
  const isOwner = actor.subject === actor.ownerSubject;
  const isSelf = row.account_subject && actor.subject === row.account_subject;
  if (!isOwner && !isSelf) throw new HttpError(403, 'Participant authorization required');
  return {
    earnings_id: row.id,
    participant_id: row.participant_id,
    agreement_id: row.agreement_id,
    agreement_type: row.agreement_type,
    source_type: row.source_type,
    amount_cents: Number(row.amount_cents),
    currency: row.currency,
    status: row.status,
    plain_status: row.plain_status,
    verified_paid: row.status === 'PAID',
    live_payroll_executed: false,
    created_at: Number(row.created_at)
  };
}

async function priorEarningsCommand(database, requestId, requestHash, conflictMessage) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_earnings_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, conflictMessage);
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function batchChanges(result) {
  const value = result?.meta?.changes ?? result?.changes;
  return Number.isSafeInteger(Number(value)) ? Number(value) : null;
}

function exactEarningsTransitionResult(resultJson, expected, unavailableMessage) {
  let parsed;
  try { parsed = JSON.parse(resultJson); }
  catch { throw new HttpError(503, unavailableMessage); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(503, unavailableMessage);
  const expectedKeys = Object.keys(expected).sort();
  const actualKeys = Object.keys(parsed).sort();
  if (actualKeys.length !== expectedKeys.length
    || actualKeys.some((key, index) => key !== expectedKeys[index])
    || expectedKeys.some((key) => parsed[key] !== expected[key])) {
    throw new HttpError(503, unavailableMessage);
  }
  return {...expected};
}

async function priorEarningsTransitionCommand(database, {
  requestId,
  requestHash,
  action,
  earningsId,
  expected,
  conflictMessage,
  unavailableMessage
}) {
  const prior = await database.prepare(
    'SELECT earnings_id,request_hash,action,result_json FROM artisan_earnings_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash || prior.action !== action || prior.earnings_id !== earningsId) {
    throw new HttpError(409, conflictMessage);
  }
  return {...exactEarningsTransitionResult(prior.result_json, expected, unavailableMessage), idempotent: true};
}

export async function approveArtisanEarningsEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.earningsId !== 'string' || !ID_PATTERN.test(input.earningsId)) invalid('Earnings entry is invalid');
  const plainStatus = textField(
    input.plainStatus || 'Approved gross amount. Not paid yet.',
    'Plain status',
    {min: 1, max: 200}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings-approve.v1',
    earnings_id: input.earningsId,
    status: 'APPROVED',
    plain_status: plainStatus,
    verified_paid: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const entry = await database.prepare(
    `SELECT id,participant_id,amount_cents,currency,status,content_version
     FROM artisan_earnings_entries WHERE id=?`
  ).bind(input.earningsId).first();
  if (!entry) throw new HttpError(404, 'Earnings entry not found');
  const commandId = `artisan-ecmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    earnings_id: entry.id,
    participant_id: entry.participant_id,
    status: 'APPROVED',
    amount_cents: Number(entry.amount_cents),
    currency: entry.currency,
    plain_status: plainStatus,
    verified_paid: false,
    live_payroll_executed: false,
    content_version: 2,
    content_hash: contentHash
  };
  const conflictMessage = 'Artisan earnings approve retry conflicts with the original request';
  const unavailableMessage = 'Artisan earnings approval receipt is unavailable';
  const replay = await priorEarningsTransitionCommand(database, {
    requestId: input.requestId,
    requestHash,
    action: 'APPROVE',
    earningsId: input.earningsId,
    expected: result,
    conflictMessage,
    unavailableMessage
  });
  if (replay) return replay;
  if (entry.status !== 'PENDING') throw new HttpError(409, 'Only pending earnings can be approved');
  let outcomes;
  try {
    outcomes = await database.batch([
      database.prepare(
        `UPDATE artisan_earnings_entries
         SET status='APPROVED',plain_status=?,content_version=content_version+1,content_hash=?
         WHERE id=? AND status='PENDING' AND content_version=1`
      ).bind(plainStatus, contentHash, entry.id),
      database.prepare(
        `INSERT INTO artisan_earnings_commands(id,earnings_id,request_id,request_hash,action,result_json)
         SELECT ?,?,?,?,'APPROVE',? WHERE changes()=1`
      ).bind(commandId, entry.id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const racedReplay = await priorEarningsTransitionCommand(database, {
      requestId: input.requestId, requestHash, action: 'APPROVE', earningsId: input.earningsId,
      expected: result, conflictMessage, unavailableMessage
    });
    if (racedReplay) return racedReplay;
    throw error;
  }
  if (outcomes?.length !== 2 || outcomes.some((outcome) => batchChanges(outcome) !== 1)) {
    const racedReplay = await priorEarningsTransitionCommand(database, {
      requestId: input.requestId, requestHash, action: 'APPROVE', earningsId: input.earningsId,
      expected: result, conflictMessage, unavailableMessage
    });
    if (racedReplay) return racedReplay;
    const current = await database.prepare('SELECT status FROM artisan_earnings_entries WHERE id=?').bind(entry.id).first();
    if (current && current.status !== 'PENDING') throw new HttpError(409, 'Only pending earnings can be approved');
    throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  }
  return {...result, idempotent: false};
}

export async function markArtisanEarningsPaid(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.earningsId !== 'string' || !ID_PATTERN.test(input.earningsId)) invalid('Earnings entry is invalid');
  if (!Number.isSafeInteger(input?.paymentEvidenceDate) || input.paymentEvidenceDate < 1) {
    invalid('Payment evidence date is required');
  }
  const plainStatus = textField(
    input.plainStatus || `Verified paid with dated evidence ${input.paymentEvidenceDate}. Live payroll stays blocked.`,
    'Plain status',
    {min: 1, max: 200}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings-paid.v1',
    earnings_id: input.earningsId,
    status: 'PAID',
    payment_evidence_date: input.paymentEvidenceDate,
    verified_paid: true,
    live_payroll_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-earnings-paid-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const entry = await database.prepare(
    `SELECT id,participant_id,amount_cents,currency,status,content_version
     FROM artisan_earnings_entries WHERE id=?`
  ).bind(input.earningsId).first();
  if (!entry) throw new HttpError(404, 'Earnings entry not found');
  const commandId = `artisan-ecmd-${(await sha256Hex(`${input.requestId}\npaid`)).slice(0, 32)}`;
  const result = {
    earnings_id: entry.id,
    participant_id: entry.participant_id,
    status: 'PAID',
    amount_cents: Number(entry.amount_cents),
    currency: entry.currency,
    plain_status: plainStatus,
    payment_evidence_date: input.paymentEvidenceDate,
    verified_paid: true,
    live_payroll_executed: false,
    content_version: 3,
    content_hash: contentHash
  };
  const conflictMessage = 'Artisan earnings paid retry conflicts with the original request';
  const unavailableMessage = 'Artisan earnings payment receipt is unavailable';
  const replay = await priorEarningsTransitionCommand(database, {
    requestId: input.requestId,
    requestHash,
    action: 'MARK_PAID',
    earningsId: input.earningsId,
    expected: result,
    conflictMessage,
    unavailableMessage
  });
  if (replay) return replay;
  if (entry.status !== 'APPROVED') {
    throw new HttpError(409, 'Only approved earnings can be marked paid with payment evidence');
  }
  let outcomes;
  try {
    outcomes = await database.batch([
      database.prepare(
        `UPDATE artisan_earnings_entries
         SET status='PAID',plain_status=?,content_version=content_version+1,content_hash=?
         WHERE id=? AND status='APPROVED' AND content_version=2`
      ).bind(plainStatus, contentHash, entry.id),
      database.prepare(
        `INSERT INTO artisan_earnings_commands(id,earnings_id,request_id,request_hash,action,result_json)
         SELECT ?,?,?,?,'MARK_PAID',? WHERE changes()=1`
      ).bind(commandId, entry.id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const racedReplay = await priorEarningsTransitionCommand(database, {
      requestId: input.requestId, requestHash, action: 'MARK_PAID', earningsId: input.earningsId,
      expected: result, conflictMessage, unavailableMessage
    });
    if (racedReplay) return racedReplay;
    throw error;
  }
  if (outcomes?.length !== 2 || outcomes.some((outcome) => batchChanges(outcome) !== 1)) {
    const racedReplay = await priorEarningsTransitionCommand(database, {
      requestId: input.requestId, requestHash, action: 'MARK_PAID', earningsId: input.earningsId,
      expected: result, conflictMessage, unavailableMessage
    });
    if (racedReplay) return racedReplay;
    const current = await database.prepare('SELECT status FROM artisan_earnings_entries WHERE id=?').bind(entry.id).first();
    if (current && current.status !== 'APPROVED') {
      throw new HttpError(409, 'Only approved earnings can be marked paid with payment evidence');
    }
    throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  }
  return {...result, idempotent: false};
}

export async function reviewArtisanEarnings(database, input = {}, actor = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan earnings are temporarily unavailable');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) {
    invalid('Participant is invalid');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const isOwner = actor.subject === actor.ownerSubject;
  const isSelf = participant.account_subject && actor.subject === participant.account_subject;
  if (!isOwner && !isSelf) throw new HttpError(403, 'Participant authorization required');
  const periodStart = input.periodStart == null ? 0 : input.periodStart;
  const periodEnd = input.periodEnd == null ? Number.MAX_SAFE_INTEGER : input.periodEnd;
  if (!Number.isSafeInteger(periodStart) || periodStart < 0) invalid('Period start is invalid');
  if (!Number.isSafeInteger(periodEnd) || periodEnd < periodStart) invalid('Period end is invalid');
  const rows = await database.prepare(
    `SELECT e.id,e.amount_cents,e.currency,e.status,e.plain_status,e.created_at,a.agreement_type
     FROM artisan_earnings_entries e
     JOIN artisan_agreements a ON a.id=e.agreement_id
     WHERE e.participant_id=? AND e.status<>'VOID'
       AND e.created_at>=? AND e.created_at<=?
     ORDER BY e.created_at DESC,e.id DESC`
  ).bind(input.participantId, periodStart, periodEnd).all();
  const items = (rows?.results ?? rows ?? []).map((row) => ({
    earnings_id: row.id,
    agreement_type: row.agreement_type,
    amount_cents: Number(row.amount_cents),
    currency: row.currency,
    status: row.status,
    plain_status: row.plain_status,
    verified_paid: row.status === 'PAID',
    created_at: Number(row.created_at)
  }));
  const currency = items[0]?.currency || 'USD';
  let estimated = 0;
  let approved = 0;
  let paid = 0;
  for (const item of items) {
    if (item.status === 'PENDING') estimated += item.amount_cents;
    else if (item.status === 'APPROVED') approved += item.amount_cents;
    else if (item.status === 'PAID') paid += item.amount_cents;
  }
  return {
    participant_id: input.participantId,
    period: {start: periodStart, end: periodEnd === Number.MAX_SAFE_INTEGER ? null : periodEnd},
    currency,
    estimated_minor: estimated,
    approved_gross_minor: approved,
    verified_paid_minor: paid,
    unconfirmed_never_marked_paid: true,
    live_payroll_executed: false,
    status: paid > 0 && estimated === 0 && approved === 0
      ? 'VERIFIED_PAID'
      : approved > 0
        ? 'APPROVED_PENDING_PAYMENT'
        : estimated > 0
          ? 'ESTIMATED_PENDING'
          : 'EMPTY',
    plain_status: paid > 0 && estimated === 0 && approved === 0
      ? 'Verified paid amounts only. Live payroll stays blocked.'
      : approved > 0
        ? 'Approved gross amounts are not paid until dated payment evidence is recorded.'
        : estimated > 0
          ? 'Estimated amounts are pending review and are not paid.'
          : 'No earnings in this period.',
    items
  };
}
