import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const EVENT_TYPES = new Set(['CAPTURE', 'SETTLEMENT', 'REFUND', 'DISPUTE', 'FAILED']);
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
    'SELECT request_hash,result_json FROM offertory_transaction_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Transaction integrity retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function ingestOffertoryProviderEvent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (!EVENT_TYPES.has(input.eventType)) invalid('Event type is invalid');
  if (typeof input?.providerEventId !== 'string' || !ID_PATTERN.test(input.providerEventId)) {
    invalid('Provider event is invalid');
  }
  if (!Number.isSafeInteger(input?.amountCents) || input.amountCents < 1 || input.amountCents > 100_000_000) {
    invalid('Amount is invalid');
  }
  if (!Number.isSafeInteger(input?.occurredAt) || input.occurredAt < 0) invalid('Occurred time is invalid');
  const parish = await database.prepare('SELECT id FROM offertory_parishes WHERE id=?').bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (input.currencyCode != null && input.currencyCode !== 'USD') {
    const contentHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.offertory-provider-event.v1',
      provider_event_id: input.providerEventId,
      status: 'REJECTED_CURRENCY'
    }));
    const requestHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.offertory-provider-event-ingest.v1',
      request_id: input.requestId,
      content_hash: contentHash,
      actor: actor.subject
    }));
    const replay = await priorCommand(database, input.requestId, requestHash);
    if (replay) return replay;
    const id = `offprov-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
    const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\nevent`)).slice(0, 32)}`;
    const providerAccountRef = textField(input.providerAccountRef || 'prov-acct-unknown', 'Provider account', {min: 8, max: 120});
    const result = {
      event_id: id,
      provider_event_id: input.providerEventId,
      status: 'REJECTED_CURRENCY',
      live_applied: false,
      notice: 'Wrong currency rejected. Live provider apply stays blocked.',
      content_hash: contentHash
    };
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_provider_events(
          id,provider_event_id,parish_id,donation_intent_id,event_type,amount_cents,currency_code,
          provider_account_ref,occurred_at,status,live_applied,content_hash
        ) VALUES(?,?,?,NULL,?,?, 'USD',?,?,'REJECTED_CURRENCY',0,?)`
      ).bind(
        id, input.providerEventId, input.parishId, input.eventType, input.amountCents,
        providerAccountRef, input.occurredAt, contentHash
      ),
      database.prepare(
        `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'INGEST_PROVIDER_EVENT',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
    return {...result, idempotent: false};
  }
  const providerAccountRef = textField(input.providerAccountRef, 'Provider account', {min: 8, max: 120});
  let donationIntentId = null;
  if (input.donationIntentId != null && input.donationIntentId !== '') {
    if (typeof input.donationIntentId !== 'string' || !ID_PATTERN.test(input.donationIntentId)) {
      invalid('Donation intent is invalid');
    }
    const intent = await database.prepare(
      'SELECT id,parish_id,amount_cents FROM offertory_donation_intents WHERE id=?'
    ).bind(input.donationIntentId).first();
    if (!intent || intent.parish_id !== input.parishId) throw new HttpError(404, 'Donation intent not found');
    donationIntentId = intent.id;
  }
  const acceptContentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-provider-event.v1',
    provider_event_id: input.providerEventId,
    parish_id: input.parishId,
    donation_intent_id: donationIntentId,
    event_type: input.eventType,
    amount_cents: input.amountCents,
    currency_code: 'USD',
    status: 'ACCEPTED',
    live_applied: false
  }));
  const acceptRequestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-provider-event-ingest.v1',
    request_id: input.requestId,
    content_hash: acceptContentHash,
    actor: actor.subject
  }));
  const acceptReplay = await priorCommand(database, input.requestId, acceptRequestHash);
  if (acceptReplay) return acceptReplay;
  const duplicate = await database.prepare(
    'SELECT id FROM offertory_provider_events WHERE provider_event_id=?'
  ).bind(input.providerEventId).first();
  if (duplicate) {
    const contentHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.offertory-provider-event.v1',
      provider_event_id: input.providerEventId,
      status: 'REJECTED_DUPLICATE'
    }));
    const requestHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.offertory-provider-event-ingest.v1',
      request_id: input.requestId,
      content_hash: contentHash,
      actor: actor.subject
    }));
    const replay = await priorCommand(database, input.requestId, requestHash);
    if (replay) return replay;
    const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\ndup`)).slice(0, 32)}`;
    const result = {
      event_id: duplicate.id,
      provider_event_id: input.providerEventId,
      status: 'REJECTED_DUPLICATE',
      live_applied: false,
      notice: 'Duplicate provider event rejected. Live provider apply stays blocked.',
      content_hash: contentHash
    };
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'INGEST_PROVIDER_EVENT',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
    return {...result, idempotent: false};
  }
  if (input.eventType === 'SETTLEMENT' || input.eventType === 'REFUND') {
    const priorCapture = await database.prepare(
      `SELECT id,occurred_at FROM offertory_provider_events
       WHERE parish_id=? AND event_type='CAPTURE' AND status='ACCEPTED'
       ORDER BY occurred_at DESC LIMIT 1`
    ).bind(input.parishId).first();
    if (priorCapture && Number(priorCapture.occurred_at) > input.occurredAt) {
      const contentHash = await sha256Hex(JSON.stringify({
        format: 'nyahsark.offertory-provider-event.v1',
        provider_event_id: input.providerEventId,
        status: 'REJECTED_ORDER'
      }));
      const requestHash = await sha256Hex(JSON.stringify({
        format: 'nyahsark.offertory-provider-event-ingest.v1',
        request_id: input.requestId,
        content_hash: contentHash,
        actor: actor.subject
      }));
      const replay = await priorCommand(database, input.requestId, requestHash);
      if (replay) return replay;
      const id = `offprov-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
      const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\norder`)).slice(0, 32)}`;
      const result = {
        event_id: id,
        provider_event_id: input.providerEventId,
        status: 'REJECTED_ORDER',
        live_applied: false,
        notice: 'Out-of-order provider event rejected. Live provider apply stays blocked.',
        content_hash: contentHash
      };
      await database.batch([
        database.prepare(
          `INSERT INTO offertory_provider_events(
            id,provider_event_id,parish_id,donation_intent_id,event_type,amount_cents,currency_code,
            provider_account_ref,occurred_at,status,live_applied,content_hash
          ) VALUES(?,?,?,?,?,?,'USD',?,?,'REJECTED_ORDER',0,?)`
        ).bind(
          id, input.providerEventId, input.parishId, donationIntentId, input.eventType, input.amountCents,
          providerAccountRef, input.occurredAt, contentHash
        ),
        database.prepare(
          `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
           VALUES(?,?,?,'INGEST_PROVIDER_EVENT',?)`
        ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
      ]);
      return {...result, idempotent: false};
    }
  }
  const id = `offprov-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const result = {
    event_id: id,
    provider_event_id: input.providerEventId,
    parish_id: input.parishId,
    donation_intent_id: donationIntentId,
    event_type: input.eventType,
    amount_cents: input.amountCents,
    currency_code: 'USD',
    status: 'ACCEPTED',
    live_applied: false,
    notice: 'Provider event accepted for local integrity review. Live apply stays blocked.',
    content_hash: acceptContentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_provider_events(
        id,provider_event_id,parish_id,donation_intent_id,event_type,amount_cents,currency_code,
        provider_account_ref,occurred_at,status,live_applied,content_hash
      ) VALUES(?,?,?,?,?,?,'USD',?,?,'ACCEPTED',0,?)`
    ).bind(
      id, input.providerEventId, input.parishId, donationIntentId, input.eventType, input.amountCents,
      providerAccountRef, input.occurredAt, acceptContentHash
    ),
    database.prepare(
      `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'INGEST_PROVIDER_EVENT',?)`
    ).bind(commandId, input.requestId, acceptRequestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryProviderEvents(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,provider_event_id,parish_id,event_type,amount_cents,currency_code,provider_account_ref,occurred_at,status,live_applied
     FROM offertory_provider_events
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      event_id: row.id,
      provider_event_id: row.provider_event_id,
      parish_id: row.parish_id,
      event_type: row.event_type,
      amount_cents: Number(row.amount_cents),
      currency_code: row.currency_code,
      provider_account_ref: row.provider_account_ref,
      occurred_at: Number(row.occurred_at),
      status: row.status,
      live_applied: Number(row.live_applied) === 1
    }))
  };
}

export async function reconcileOffertorySettlement(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (!Number.isSafeInteger(input?.expectedNetCents)) invalid('Expected net is invalid');
  if (!Number.isSafeInteger(input?.actualNetCents)) invalid('Actual net is invalid');
  const providerAccountRef = textField(input.providerAccountRef, 'Provider account', {min: 8, max: 120});
  const parish = await database.prepare('SELECT id FROM offertory_parishes WHERE id=?').bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const discrepancy = input.actualNetCents - input.expectedNetCents;
  const status = discrepancy === 0 ? 'MATCHED' : 'MISMATCH';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-settlement-run.v1',
    parish_id: input.parishId,
    provider_account_ref: providerAccountRef,
    expected_net_cents: input.expectedNetCents,
    actual_net_cents: input.actualNetCents,
    discrepancy_cents: discrepancy,
    status,
    live_settled: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-settlement-reconcile.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offsettl-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\nsettle`)).slice(0, 32)}`;
  const result = {
    settlement_id: id,
    parish_id: input.parishId,
    provider_account_ref: providerAccountRef,
    expected_net_cents: input.expectedNetCents,
    actual_net_cents: input.actualNetCents,
    discrepancy_cents: discrepancy,
    currency_code: 'USD',
    status,
    live_settled: false,
    notice: status === 'MATCHED'
      ? 'Settlement matched locally. Live settlement stays blocked.'
      : 'Settlement mismatch recorded for review. Live settlement stays blocked.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_settlement_runs(
        id,parish_id,provider_account_ref,expected_net_cents,actual_net_cents,currency_code,
        status,discrepancy_cents,live_settled,content_hash
      ) VALUES(?,?,?,?,?,'USD',?,?,0,?)`
    ).bind(
      id, input.parishId, providerAccountRef, input.expectedNetCents, input.actualNetCents,
      status, discrepancy, contentHash
    ),
    database.prepare(
      `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECONCILE_SETTLEMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertorySettlementRuns(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,provider_account_ref,expected_net_cents,actual_net_cents,currency_code,status,discrepancy_cents,live_settled
     FROM offertory_settlement_runs
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      settlement_id: row.id,
      parish_id: row.parish_id,
      provider_account_ref: row.provider_account_ref,
      expected_net_cents: Number(row.expected_net_cents),
      actual_net_cents: Number(row.actual_net_cents),
      currency_code: row.currency_code,
      status: row.status,
      discrepancy_cents: Number(row.discrepancy_cents),
      live_settled: Number(row.live_settled) === 1
    }))
  };
}

export async function requestOffertoryDonationRefund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.donationIntentId !== 'string' || !ID_PATTERN.test(input.donationIntentId)) {
    invalid('Donation intent is invalid');
  }
  if (!Number.isSafeInteger(input?.requestedCents) || input.requestedCents < 1) invalid('Refund amount is invalid');
  const reason = textField(input.reasonSummary, 'Reason', {min: 1, max: 200});
  const intent = await database.prepare(
    'SELECT id,parish_id,amount_cents FROM offertory_donation_intents WHERE id=?'
  ).bind(input.donationIntentId).first();
  if (!intent) throw new HttpError(404, 'Donation intent not found');
  if (input.requestedCents > Number(intent.amount_cents)) {
    throw new HttpError(409, 'Refund cannot exceed captured total');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-refund.v1',
    donation_intent_id: intent.id,
    requested_cents: input.requestedCents,
    status: 'REQUESTED',
    live_refund_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-refund-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offref-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\nrefund`)).slice(0, 32)}`;
  const result = {
    refund_id: id,
    donation_intent_id: intent.id,
    parish_id: intent.parish_id,
    requested_cents: input.requestedCents,
    currency_code: 'USD',
    status: 'REQUESTED',
    reason_summary: reason,
    live_refund_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_donation_refunds(
        id,donation_intent_id,parish_id,requested_cents,currency_code,status,reason_summary,
        live_refund_executed,content_hash
      ) VALUES(?,?,?,?,'USD','REQUESTED',?,0,?)`
    ).bind(id, intent.id, intent.parish_id, input.requestedCents, reason, contentHash),
    database.prepare(
      `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_REFUND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryDonationRefunds(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,donation_intent_id,parish_id,requested_cents,currency_code,status,reason_summary,live_refund_executed
     FROM offertory_donation_refunds
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      refund_id: row.id,
      donation_intent_id: row.donation_intent_id,
      parish_id: row.parish_id,
      requested_cents: Number(row.requested_cents),
      currency_code: row.currency_code,
      status: row.status,
      reason_summary: row.reason_summary,
      live_refund_executed: Number(row.live_refund_executed) === 1
    }))
  };
}

export async function approveOffertoryDonationRefund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory transaction integrity is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.refundId !== 'string' || !ID_PATTERN.test(input.refundId)) invalid('Refund is invalid');
  if (!Number.isSafeInteger(input?.approvedCents) || input.approvedCents < 1) invalid('Approved amount is invalid');
  const refund = await database.prepare(
    `SELECT id,donation_intent_id,parish_id,requested_cents,status FROM offertory_donation_refunds WHERE id=?`
  ).bind(input.refundId).first();
  if (!refund) throw new HttpError(404, 'Refund not found');
  if (input.approvedCents > Number(refund.requested_cents)) {
    throw new HttpError(409, 'Approved refund cannot exceed requested amount');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-refund-approve.v1',
    refund_id: refund.id,
    approved_cents: input.approvedCents,
    status: 'BLOCKED_LIVE',
    live_refund_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-donation-refund-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (refund.status !== 'REQUESTED') throw new HttpError(409, 'Refund is not awaiting approval');
  const commandId = `offtxcmd-${(await sha256Hex(`${input.requestId}\napprove-refund`)).slice(0, 32)}`;
  const result = {
    refund_id: refund.id,
    donation_intent_id: refund.donation_intent_id,
    parish_id: refund.parish_id,
    approved_cents: input.approvedCents,
    status: 'BLOCKED_LIVE',
    provider_action: 'BLOCKED_LIVE',
    live_refund_executed: false,
    notice: 'Refund approved locally but live provider refund stays blocked.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_donation_refunds
       SET status='BLOCKED_LIVE',approved_cents=?,content_hash=?
       WHERE id=? AND status='REQUESTED'`
    ).bind(input.approvedCents, contentHash, refund.id),
    database.prepare(
      `INSERT INTO offertory_transaction_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_REFUND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
