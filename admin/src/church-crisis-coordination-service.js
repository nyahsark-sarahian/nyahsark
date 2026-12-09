import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const SEVERITIES = new Set(['LOW', 'MODERATE', 'HIGH', 'CRITICAL']);
const EMERGENCY_GUIDANCE = 'If anyone is in immediate danger, contact local emergency services first. This system does not dispatch responders.';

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM church_crisis_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Church crisis retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitCrisisReport(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Crisis reports are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const organizationLabel = textField(input.organizationLabel, 'Organization label', {min: 1, max: 160});
  const category = textField(input.category, 'Category', {min: 1, max: 80});
  const factualSummary = textField(input.factualSummary, 'Factual summary', {min: 1, max: 800});
  const imminentDanger = input.imminentDanger === true;
  const emergencyGuidance = imminentDanger
    ? EMERGENCY_GUIDANCE
    : 'Report received for human triage. Contact emergency services if the situation becomes dangerous.';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-report.v1',
    organization_label: organizationLabel,
    category,
    factual_summary: factualSummary,
    imminent_danger: imminentDanger ? 1 : 0,
    emergency_guidance: emergencyGuidance,
    status: 'RECEIVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-report-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reportId = `crs-rpt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `crs-cmd-${(await sha256Hex(`${input.requestId}\nreport`)).slice(0, 32)}`;
  const result = {
    report_id: reportId,
    organization_label: organizationLabel,
    category,
    factual_summary: factualSummary,
    imminent_danger: imminentDanger,
    emergency_guidance: emergencyGuidance,
    declares_incident: false,
    status: 'RECEIVED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO crisis_reports(
        id,organization_label,category,factual_summary,imminent_danger,emergency_guidance,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'RECEIVED','CATHOLIC',?)`
    ).bind(
      reportId, organizationLabel, category, factualSummary, imminentDanger ? 1 : 0, emergencyGuidance, contentHash
    ),
    database.prepare(
      `INSERT INTO church_crisis_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function declareCrisisIncident(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Crisis incidents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Incident declaration requires commander authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reportId !== 'string' || !ID_PATTERN.test(input.reportId)) invalid('Report is invalid');
  if (!['REAL', 'DRILL'].includes(input.mode)) invalid('Incident mode is invalid');
  if (!SEVERITIES.has(input.severity)) invalid('Severity is invalid');
  const report = await database.prepare(
    `SELECT id,organization_label,status FROM crisis_reports WHERE id=?`
  ).bind(input.reportId).first();
  if (!report || !['RECEIVED', 'TRIAGE', 'VERIFIED'].includes(report.status)) {
    throw new HttpError(404, 'Crisis report not found');
  }
  const commander = subject(input.commanderSubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-incident.v1',
    report_id: report.id,
    organization_label: report.organization_label,
    mode: input.mode,
    severity: input.severity,
    commander_subject: commander,
    status: 'DECLARED',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-incident-declare.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const incidentId = `crs-inc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `crs-cmd-${(await sha256Hex(`${input.requestId}\nincident`)).slice(0, 32)}`;
  const result = {
    incident_id: incidentId,
    report_id: report.id,
    organization_label: report.organization_label,
    mode: input.mode,
    severity: input.severity,
    commander_subject: commander,
    status: 'DECLARED',
    version: 1,
    automation_dispatch: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO crisis_incidents(
        id,report_id,organization_label,mode,severity,commander_subject,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'DECLARED',1,'CATHOLIC',?)`
    ).bind(incidentId, report.id, report.organization_label, input.mode, input.severity, commander, contentHash),
    database.prepare(
      `UPDATE crisis_reports SET status='VERIFIED' WHERE id=?`
    ).bind(report.id),
    database.prepare(
      `INSERT INTO church_crisis_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'DECLARE_INCIDENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function queueAuthorizedCrisisAlert(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Crisis alerts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Crisis alert authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.incidentId !== 'string' || !ID_PATTERN.test(input.incidentId)) invalid('Incident is invalid');
  if (input.approved !== true) invalid('Human approval is required before an alert can be queued');
  if (input.automationSend === true) invalid('Automation cannot send crisis alerts');
  const incident = await database.prepare(
    `SELECT id,mode,status FROM crisis_incidents WHERE id=?`
  ).bind(input.incidentId).first();
  if (!incident || !['DECLARED', 'ACTIVE', 'STABILIZED'].includes(incident.status)) {
    throw new HttpError(404, 'Crisis incident not found');
  }
  const messageSummary = textField(input.messageSummary, 'Message summary', {min: 1, max: 800});
  const audienceSummary = textField(input.audienceSummary, 'Audience summary', {min: 1, max: 400});
  const deliveryMode = incident.mode === 'DRILL' ? 'DRILL_SANDBOX' : 'REAL_AUDIENCE';
  if (incident.mode === 'DRILL' && input.forceRealAudience === true) {
    invalid('Drill alerts cannot reach a real audience');
  }
  const approvedBy = subject(input.approvedBySubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-alert.v1',
    incident_id: incident.id,
    message_summary: messageSummary,
    audience_summary: audienceSummary,
    approved_by_subject: approvedBy,
    status: 'QUEUED',
    delivery_mode: deliveryMode,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-alert-queue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const alertId = `crs-alt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `crs-cmd-${(await sha256Hex(`${input.requestId}\nalert`)).slice(0, 32)}`;
  const result = {
    alert_id: alertId,
    incident_id: incident.id,
    message_summary: messageSummary,
    audience_summary: audienceSummary,
    approved_by_subject: approvedBy,
    status: 'QUEUED',
    delivery_mode: deliveryMode,
    live_send: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO crisis_alerts(
        id,incident_id,message_summary,audience_summary,approved_by_subject,status,delivery_mode,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'QUEUED',?,'CATHOLIC',?)`
    ).bind(alertId, incident.id, messageSummary, audienceSummary, approvedBy, deliveryMode, contentHash),
    database.prepare(
      `INSERT INTO church_crisis_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_ALERT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assignCrisisTask(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Crisis tasks are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Crisis task assignment requires command authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.incidentId !== 'string' || !ID_PATTERN.test(input.incidentId)) invalid('Incident is invalid');
  const incident = await database.prepare(
    `SELECT id,status FROM crisis_incidents WHERE id=?`
  ).bind(input.incidentId).first();
  if (!incident || !['DECLARED', 'ACTIVE', 'STABILIZED', 'RECOVERY'].includes(incident.status)) {
    throw new HttpError(404, 'Crisis incident not found');
  }
  const assignee = subject(input.assigneeSubject);
  const instructionSummary = textField(input.instructionSummary, 'Instruction summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-task.v1',
    incident_id: incident.id,
    assignee_subject: assignee,
    instruction_summary: instructionSummary,
    status: 'ASSIGNED',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.crisis-task-assign.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const taskId = `crs-tsk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `crs-cmd-${(await sha256Hex(`${input.requestId}\ntask`)).slice(0, 32)}`;
  const result = {
    task_id: taskId,
    incident_id: incident.id,
    assignee_subject: assignee,
    instruction_summary: instructionSummary,
    status: 'ASSIGNED',
    version: 1,
    capacity_fabricated: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO crisis_tasks(
        id,incident_id,assignee_subject,instruction_summary,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ASSIGNED',1,'CATHOLIC',?)`
    ).bind(taskId, incident.id, assignee, instructionSummary, contentHash),
    database.prepare(
      `INSERT INTO church_crisis_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSIGN_TASK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
