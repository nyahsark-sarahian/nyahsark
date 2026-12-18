import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Facilities management requires owner authorization');
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM facilities_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Facilities retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitFacilitiesMaintenanceReport(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Maintenance reports are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const siteLabel = textField(input.siteLabel, 'Site label', {min: 1, max: 160});
  const assetLabel = textField(input.assetLabel, 'Asset label', {min: 1, max: 160});
  const categoryLabel = textField(input.categoryLabel, 'Category label', {min: 1, max: 120});
  const descriptionText = textField(input.descriptionText, 'Description', {min: 1, max: 800});
  const urgencyLabel = textField(input.urgencyLabel, 'Urgency label', {min: 1, max: 80});
  const safetyNotice = textField(input.safetyNotice || 'Human triage required. This is not an emergency dispatch system.', 'Safety notice', {min: 1, max: 400});
  const reporterSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-maintenance-report.v1',
    public_slug: input.publicSlug, site_label: siteLabel, asset_label: assetLabel, category_label: categoryLabel,
    description_text: descriptionText, urgency_label: urgencyLabel, safety_notice: safetyNotice,
    reporter_subject: reporterSubject, status: 'SUBMITTED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-maintenance-report-submit.v1',
    request_id: input.requestId, content_hash: contentHash, actor: reporterSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reportId = `fac-rpt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nreport`)).slice(0, 32)}`;
  const result = {
    report_id: reportId, public_slug: input.publicSlug, reference: reportId, status: 'SUBMITTED',
    safety_notice: safetyNotice, human_triage_required: true, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO facilities_maintenance_reports(
        id,public_slug,site_label,asset_label,category_label,description_text,urgency_label,safety_notice,reporter_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(reportId, input.publicSlug, siteLabel, assetLabel, categoryLabel, descriptionText, urgencyLabel, safetyNotice, reporterSubject, contentHash),
    database.prepare(
      `INSERT INTO facilities_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'SUBMIT_MAINTENANCE_REPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openFacilitiesWorkOrder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Work orders are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reportId !== 'string' || !ID_PATTERN.test(input.reportId)) invalid('Report is invalid');
  if (input?.authorizationApproved !== true) invalid('Work orders require human authorization approval');
  const report = await database.prepare(`SELECT id,status FROM facilities_maintenance_reports WHERE id=?`).bind(input.reportId).first();
  if (!report || !['SUBMITTED', 'TRIAGED'].includes(report.status)) throw new HttpError(404, 'Triageable maintenance report not found');
  const assigneeLabel = textField(input.assigneeLabel, 'Assignee label', {min: 1, max: 160});
  const estimateLabel = textField(input.estimateLabel, 'Estimate label', {min: 1, max: 160});
  const partsLabel = textField(input.partsLabel, 'Parts label', {min: 1, max: 400});
  const inspectionEvidence = textField(input.inspectionEvidence || 'Pending inspection', 'Inspection evidence', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-work-order.v1',
    report_id: report.id, assignee_label: assigneeLabel, estimate_label: estimateLabel,
    authorization_approved: 1, parts_label: partsLabel, inspection_evidence: inspectionEvidence,
    status: 'OPEN', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-work-order-open.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const workOrderId = `fac-wo-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nwork-order`)).slice(0, 32)}`;
  const result = {
    work_order_id: workOrderId, report_id: report.id, assignee_label: assigneeLabel, estimate_label: estimateLabel,
    authorization_approved: true, status: 'OPEN', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO facilities_work_orders(
        id,report_id,assignee_label,estimate_label,authorization_approved,parts_label,inspection_evidence,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,?,?,'OPEN','CATHOLIC',?)`
    ).bind(workOrderId, report.id, assigneeLabel, estimateLabel, partsLabel, inspectionEvidence, contentHash),
    database.prepare(`UPDATE facilities_maintenance_reports SET status='TRIAGED' WHERE id=?`).bind(report.id),
    database.prepare(
      `INSERT INTO facilities_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'OPEN_WORK_ORDER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFacilitiesWorkOrders(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Work orders are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,report_id,assignee_label,estimate_label,parts_label,inspection_evidence,status
     FROM facilities_work_orders
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      work_order_id: row.id,
      report_id: row.report_id,
      assignee_label: row.assignee_label,
      estimate_label: row.estimate_label,
      parts_label: row.parts_label,
      inspection_evidence: row.inspection_evidence,
      status: row.status
    }))
  };
}

export async function transitionFacilitiesWorkOrder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Work order transitions are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workOrderId !== 'string' || !ID_PATTERN.test(input.workOrderId)) invalid('Work order is invalid');
  if (!['IN_PROGRESS', 'INSPECTING', 'CLOSED'].includes(input.toStatus)) invalid('Work order status is invalid');
  const workOrder = await database.prepare(`SELECT id,status,content_hash FROM facilities_work_orders WHERE id=?`).bind(input.workOrderId).first();
  if (!workOrder) throw new HttpError(404, 'Work order not found');
  const noteText = textField(input.noteText, 'Note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-work-order-transition.v1',
    work_order_id: workOrder.id, from_status: workOrder.status, to_status: input.toStatus,
    note_text: noteText, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-work-order-transition.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const transitionId = `fac-trn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\ntransition`)).slice(0, 32)}`;
  const result = {
    transition_id: transitionId, work_order_id: workOrder.id, from_status: workOrder.status, to_status: input.toStatus,
    status: input.toStatus, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO facilities_work_order_transitions(
        id,work_order_id,from_status,to_status,actor_subject,note_text,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(transitionId, workOrder.id, workOrder.status, input.toStatus, actor.subject, noteText, contentHash),
    database.prepare(`UPDATE facilities_work_orders SET status=?, content_hash=? WHERE id=?`).bind(input.toStatus, contentHash, workOrder.id),
    database.prepare(
      `INSERT INTO facilities_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'TRANSITION_WORK_ORDER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFacilitiesWorkOrderTransitions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Work order transitions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,work_order_id,from_status,to_status,actor_subject,note_text
     FROM facilities_work_order_transitions
     WHERE actor_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      transition_id: row.id,
      work_order_id: row.work_order_id,
      from_status: row.from_status,
      to_status: row.to_status,
      actor_subject: row.actor_subject,
      note_text: row.note_text,
      status: row.to_status
    }))
  };
}

export async function registerFacilitiesMeter(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Facility meters are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.surveillanceOrControl === true) invalid('Facility meters must not enable surveillance or control');
  const meterLabel = textField(input.meterLabel, 'Meter label', {min: 1, max: 160});
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  const intervalLabel = textField(input.intervalLabel, 'Interval label', {min: 1, max: 80});
  const baselineLabel = textField(input.baselineLabel, 'Baseline label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-meter.v1',
    public_slug: input.publicSlug, meter_label: meterLabel, source_label: sourceLabel, interval_label: intervalLabel,
    baseline_label: baselineLabel, surveillance_or_control: 0, status: 'ACTIVE', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-meter-register.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const meterId = `fac-mtr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nmeter`)).slice(0, 32)}`;
  const result = {
    meter_id: meterId, public_slug: input.publicSlug, meter_label: meterLabel, source_label: sourceLabel,
    interval_label: intervalLabel, baseline_label: baselineLabel, surveillance_or_control: false,
    status: 'ACTIVE', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO facilities_meters(
        id,public_slug,meter_label,source_label,interval_label,baseline_label,surveillance_or_control,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'ACTIVE','CATHOLIC',?)`
    ).bind(meterId, input.publicSlug, meterLabel, sourceLabel, intervalLabel, baselineLabel, contentHash),
    database.prepare(
      `INSERT INTO facilities_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'REGISTER_METER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function ingestFacilitiesMeterReading(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Meter readings are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.meterId !== 'string' || !ID_PATTERN.test(input.meterId)) invalid('Meter is invalid');
  const meter = await database.prepare(`SELECT id,status FROM facilities_meters WHERE id=?`).bind(input.meterId).first();
  if (!meter || meter.status !== 'ACTIVE') throw new HttpError(404, 'Active meter not found');
  const readingValue = textField(input.readingValue, 'Reading value', {min: 1, max: 80});
  const qualityLabel = textField(input.qualityLabel, 'Quality label', {min: 1, max: 80});
  const anomalyFlagged = input.anomalyFlagged === true;
  if (anomalyFlagged && input.humanReviewed !== true) invalid('Anomalous readings require human review');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-meter-reading.v1',
    meter_id: meter.id, reading_value: readingValue, quality_label: qualityLabel,
    anomaly_flagged: anomalyFlagged ? 1 : 0, human_reviewed: anomalyFlagged ? 1 : 0,
    status: anomalyFlagged ? 'REVIEW_REQUIRED' : 'RECORDED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.facilities-meter-reading-ingest.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const readingId = `fac-rdg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nreading`)).slice(0, 32)}`;
  const status = anomalyFlagged ? 'REVIEW_REQUIRED' : 'RECORDED';
  const result = {
    reading_id: readingId, meter_id: meter.id, reading_value: readingValue, quality_label: qualityLabel,
    anomaly_flagged: anomalyFlagged, human_reviewed: anomalyFlagged, status, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO facilities_meter_readings(
        id,meter_id,reading_value,quality_label,anomaly_flagged,human_reviewed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(readingId, meter.id, readingValue, qualityLabel, anomalyFlagged ? 1 : 0, anomalyFlagged ? 1 : 0, status, contentHash),
    database.prepare(
      `INSERT INTO facilities_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'INGEST_METER_READING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
