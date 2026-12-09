import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const HEX64 = /^[0-9a-f]{64}$/;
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM financial_integrity_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Financial integrity retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function importFinancialBatch(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Financial imports are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Financial import requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orgId !== 'string' || !ID_PATTERN.test(input.orgId)) invalid('Organization is invalid');
  if (typeof input?.sourceChecksum !== 'string' || !HEX64.test(input.sourceChecksum)) invalid('Source checksum is invalid');
  if (!Array.isArray(input?.transactions) || input.transactions.length < 1 || input.transactions.length > 200) {
    invalid('Transactions are invalid');
  }
  const periodLabel = textField(input.periodLabel, 'Period label', {min: 1, max: 40});
  const normalized = [];
  for (let index = 0; index < input.transactions.length; index += 1) {
    const row = input.transactions[index];
    if (!['INFLOW', 'OUTFLOW'].includes(row?.direction)) invalid(`Transaction ${index + 1} direction is invalid`);
    const amountCents = Number(row.amountCents);
    if (!Number.isInteger(amountCents) || amountCents <= 0) invalid(`Transaction ${index + 1} amount is invalid`);
    const memo = textField(row.memo, `Transaction ${index + 1} memo`, {min: 1, max: 200});
    let fundId = null;
    if (row.fundId != null) {
      if (typeof row.fundId !== 'string' || !ID_PATTERN.test(row.fundId)) invalid(`Transaction ${index + 1} fund is invalid`);
      fundId = row.fundId;
    }
    normalized.push({direction: row.direction, amount_cents: amountCents, memo, fund_id: fundId});
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-import-batch.v1',
    org_id: input.orgId,
    period_label: periodLabel,
    source_checksum: input.sourceChecksum,
    transactions: normalized,
    status: 'IMPORTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-import-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const batchId = `fin-bat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fin-cmd-${(await sha256Hex(`${input.requestId}\nimport`)).slice(0, 32)}`;
  const statements = [
    database.prepare(
      `INSERT INTO financial_import_batches(
        id,org_id,period_label,source_checksum,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'IMPORTED','CATHOLIC',?)`
    ).bind(batchId, input.orgId, periodLabel, input.sourceChecksum, contentHash)
  ];
  const transactionResults = [];
  for (let index = 0; index < normalized.length; index += 1) {
    const row = normalized[index];
    const transactionId = `fin-txn-${(await sha256Hex(`${input.requestId}\n${index}`)).slice(0, 32)}`;
    const txnHash = await sha256Hex(JSON.stringify({format: 'nyahsark.financial-txn.v1', batch_id: batchId, ...row}));
    statements.push(database.prepare(
      `INSERT INTO financial_transactions(
        id,batch_id,org_id,fund_id,direction,amount_cents,memo,content_hash
      ) VALUES(?,?,?,?,?,?,?,?)`
    ).bind(transactionId, batchId, input.orgId, row.fund_id, row.direction, row.amount_cents, row.memo, txnHash));
    transactionResults.push({transaction_id: transactionId, ...row});
  }
  const result = {
    batch_id: batchId,
    org_id: input.orgId,
    period_label: periodLabel,
    source_checksum: input.sourceChecksum,
    status: 'IMPORTED',
    transactions: transactionResults,
    money_moved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  statements.push(database.prepare(
    `INSERT INTO financial_integrity_commands(id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,'IMPORT_BATCH',?)`
  ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function createFinancialReport(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Financial reports are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Financial report authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.batchId !== 'string' || !ID_PATTERN.test(input.batchId)) invalid('Batch is invalid');
  const batch = await database.prepare(
    `SELECT id,org_id,source_checksum,status FROM financial_import_batches WHERE id=?`
  ).bind(input.batchId).first();
  if (!batch) throw new HttpError(404, 'Financial import batch not found');
  const rows = await database.prepare(
    `SELECT direction,amount_cents FROM financial_transactions WHERE batch_id=?`
  ).bind(batch.id).all();
  let inflow = 0;
  let outflow = 0;
  for (const row of rows?.results || []) {
    if (row.direction === 'INFLOW') inflow += row.amount_cents;
    else outflow += row.amount_cents;
  }
  const expectedInflow = Number(input.expectedInflowCents);
  const expectedOutflow = Number(input.expectedOutflowCents);
  if (!Number.isInteger(expectedInflow) || expectedInflow < 0) invalid('Expected inflow is invalid');
  if (!Number.isInteger(expectedOutflow) || expectedOutflow < 0) invalid('Expected outflow is invalid');
  const variance = (inflow - expectedInflow) + (outflow - expectedOutflow);
  const blocked = variance !== 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-report.v1',
    batch_id: batch.id,
    org_id: batch.org_id,
    total_inflow_cents: inflow,
    total_outflow_cents: outflow,
    variance_cents: variance,
    review_status: blocked ? 'BLOCKED' : 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-report-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (blocked) throw new HttpError(409, 'Imbalance or mapping failure blocks financial report approval');
  const reportId = `fin-rpt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fin-cmd-${(await sha256Hex(`${input.requestId}\nreport`)).slice(0, 32)}`;
  const result = {
    report_id: reportId,
    batch_id: batch.id,
    org_id: batch.org_id,
    total_inflow_cents: inflow,
    total_outflow_cents: outflow,
    variance_cents: variance,
    review_status: 'APPROVED',
    source_checksum: batch.source_checksum,
    money_moved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO financial_reports(
        id,batch_id,org_id,total_inflow_cents,total_outflow_cents,variance_cents,review_status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?, 'APPROVED','CATHOLIC',?)`
    ).bind(reportId, batch.id, batch.org_id, inflow, outflow, variance, contentHash),
    database.prepare(
      `UPDATE financial_import_batches SET status='RECONCILED' WHERE id=?`
    ).bind(batch.id),
    database.prepare(
      `INSERT INTO financial_integrity_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_REPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function flagFinancialAnomaly(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Financial anomalies are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Financial anomaly flagging requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.transactionId !== 'string' || !ID_PATTERN.test(input.transactionId)) invalid('Transaction is invalid');
  const txn = await database.prepare(
    `SELECT id,org_id,amount_cents,memo FROM financial_transactions WHERE id=?`
  ).bind(input.transactionId).first();
  if (!txn) throw new HttpError(404, 'Financial transaction not found');
  const ruleVersion = textField(input.ruleVersion, 'Rule version', {min: 1, max: 40});
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-anomaly.v1',
    org_id: txn.org_id,
    transaction_id: txn.id,
    rule_version: ruleVersion,
    rationale,
    conclusive: 0,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-anomaly-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const anomalyId = `fin-anm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fin-cmd-${(await sha256Hex(`${input.requestId}\nanomaly`)).slice(0, 32)}`;
  const result = {
    anomaly_id: anomalyId,
    org_id: txn.org_id,
    transaction_id: txn.id,
    rule_version: ruleVersion,
    rationale,
    conclusive: false,
    automated_accusation: false,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO financial_anomaly_candidates(
        id,org_id,transaction_id,rule_version,rationale,conclusive,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'OPEN','CATHOLIC',?)`
    ).bind(anomalyId, txn.org_id, txn.id, ruleVersion, rationale, contentHash),
    database.prepare(
      `INSERT INTO financial_integrity_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'FLAG_ANOMALY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function resolveFinancialAnomaly(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Financial anomalies are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Financial anomaly resolution requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.anomalyId !== 'string' || !ID_PATTERN.test(input.anomalyId)) invalid('Anomaly is invalid');
  if (!['EXPLAINED', 'DISMISSED', 'ESCALATED'].includes(input.decision)) invalid('Decision is invalid');
  const anomaly = await database.prepare(
    `SELECT id,status FROM financial_anomaly_candidates WHERE id=?`
  ).bind(input.anomalyId).first();
  if (!anomaly || anomaly.status !== 'OPEN') throw new HttpError(404, 'Financial anomaly not found');
  const explanation = textField(input.explanation, 'Explanation', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-anomaly-resolve.v1',
    anomaly_id: anomaly.id,
    decision: input.decision,
    explanation,
    conclusive: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.financial-anomaly-resolve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fin-cmd-${(await sha256Hex(`${input.requestId}\nresolve`)).slice(0, 32)}`;
  const result = {
    anomaly_id: anomaly.id,
    status: input.decision,
    explanation,
    conclusive: false,
    automated_action: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE financial_anomaly_candidates SET status=?,content_hash=? WHERE id=?`
    ).bind(input.decision, contentHash, anomaly.id),
    database.prepare(
      `INSERT INTO financial_integrity_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESOLVE_ANOMALY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerDesignatedFund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Designated funds are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Designated fund authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orgId !== 'string' || !ID_PATTERN.test(input.orgId)) invalid('Organization is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const restrictionVersion = textField(input.restrictionVersion, 'Restriction version', {min: 1, max: 40});
  const restrictionSummary = textField(input.restrictionSummary, 'Restriction summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.designated-fund.v1',
    org_id: input.orgId,
    public_slug: input.publicSlug,
    title,
    restriction_version: restrictionVersion,
    restriction_summary: restrictionSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.designated-fund-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const fundId = `fin-fnd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fin-cmd-${(await sha256Hex(`${input.requestId}\nfund`)).slice(0, 32)}`;
  const result = {
    fund_id: fundId,
    org_id: input.orgId,
    public_slug: input.publicSlug,
    title,
    restriction_version: restrictionVersion,
    restriction_summary: restrictionSummary,
    status: 'ACTIVE',
    silent_move_allowed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO designated_funds(
        id,org_id,public_slug,title,restriction_version,restriction_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(fundId, input.orgId, input.publicSlug, title, restrictionVersion, restrictionSummary, contentHash),
    database.prepare(
      `INSERT INTO financial_integrity_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_FUND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getDesignatedFundActivity(database, fundId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Designated funds are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Designated fund review requires owner authorization');
  if (typeof fundId !== 'string' || !ID_PATTERN.test(fundId)) throw new HttpError(404, 'Designated fund not found');
  const fund = await database.prepare(
    `SELECT id AS fund_id,org_id,public_slug,title,restriction_version,restriction_summary,status,faith_scope
     FROM designated_funds WHERE id=?`
  ).bind(fundId).first();
  if (!fund) throw new HttpError(404, 'Designated fund not found');
  const rows = await database.prepare(
    `SELECT id AS transaction_id,direction,amount_cents,memo,batch_id
     FROM financial_transactions WHERE fund_id=? ORDER BY created_at,id`
  ).bind(fundId).all();
  let inflow = 0;
  let outflow = 0;
  const activity = [];
  for (const row of rows?.results || []) {
    if (row.direction === 'INFLOW') inflow += row.amount_cents;
    else outflow += row.amount_cents;
    activity.push(row);
  }
  return {
    ...fund,
    activity,
    balance_cents: inflow - outflow,
    mismatch_review_required: activity.some((row) => !row.batch_id),
    silent_move_allowed: false
  };
}
