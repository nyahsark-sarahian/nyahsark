import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CLASSIFICATIONS = new Set(['NEUTRAL', 'CATHOLIC', 'JEWISH']);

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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function refuseLiveEmail(input) {
  if (input?.liveEmailSent === true || input?.live_email_sent === true || input?.sendEmail === true) {
    invalid('Live email stays off');
  }
}

function refuseLivePay(input) {
  if (input?.livePaymentExecuted === true || input?.live_payment_executed === true
    || input?.livePayrollExecuted === true || input?.live_payroll_executed === true
    || input?.payNow === true) {
    invalid('Live payment stays off');
  }
}

function refuseJewishClassification(value) {
  if (value === 'JEWISH') throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_enabling_control_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan enabling-control retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function approveArtisanAssignmentTemplate(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Assignment templates are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!CLASSIFICATIONS.has(input.contentClassification)) invalid('Content classification is invalid');
  refuseJewishClassification(input.contentClassification);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const stepsSummary = textField(input.stepsSummary, 'Steps summary', {min: 1, max: 800});
  const kitItemsSummary = textField(input.kitItemsSummary, 'Kit items', {min: 1, max: 800});
  const accommodationsSummary = textField(input.accommodationsSummary, 'Accommodations', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-template.v1',
    title, content_classification: input.contentClassification, steps_summary: stepsSummary,
    kit_items_summary: kitItemsSummary, accommodations_summary: accommodationsSummary,
    status: 'APPROVED', template_version: 1, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-template-approve.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const templateId = `artisan-tpl-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ecc-${(await sha256Hex(`${input.requestId}\ntemplate`)).slice(0, 32)}`;
  const result = {
    template_id: templateId, title, content_classification: input.contentClassification,
    status: 'APPROVED', template_version: 1, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_assignment_templates(
        id,title,content_classification,steps_summary,kit_items_summary,accommodations_summary,
        status,template_version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'APPROVED',1,'CATHOLIC',?)`
    ).bind(templateId, title, input.contentClassification, stepsSummary, kitItemsSummary, accommodationsSummary, contentHash),
    database.prepare(
      `INSERT INTO artisan_enabling_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_TEMPLATE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reserveArtisanMaterial(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Material reservations are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.templateId !== 'string' || !ID_PATTERN.test(input.templateId)) invalid('Template is invalid');
  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) invalid('Quantity is invalid');
  const template = await database.prepare(
    'SELECT id,status FROM artisan_assignment_templates WHERE id=?'
  ).bind(input.templateId).first();
  if (!template || template.status !== 'APPROVED') throw new HttpError(404, 'Approved template not found');
  const skuLabel = textField(input.skuLabel, 'SKU label', {min: 1, max: 120});
  let assignmentId = null;
  if (input.assignmentId != null && input.assignmentId !== '') {
    if (typeof input.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
    const assignment = await database.prepare('SELECT id FROM artisan_assignments WHERE id=?').bind(input.assignmentId).first();
    if (!assignment) throw new HttpError(404, 'Assignment not found');
    assignmentId = assignment.id;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-material-reservation.v1',
    template_id: template.id, assignment_id: assignmentId, sku_label: skuLabel,
    quantity, status: 'RESERVED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-material-reservation.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reservationId = `artisan-mat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ecc-${(await sha256Hex(`${input.requestId}\nmaterial`)).slice(0, 32)}`;
  const result = {
    reservation_id: reservationId, template_id: template.id, assignment_id: assignmentId,
    sku_label: skuLabel, quantity, status: 'RESERVED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_material_reservations(
        id,template_id,assignment_id,sku_label,quantity,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'RESERVED','CATHOLIC',?)`
    ).bind(reservationId, template.id, assignmentId, skuLabel, quantity, contentHash),
    database.prepare(
      `INSERT INTO artisan_enabling_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESERVE_MATERIAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reconcileArtisanSettlement(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Settlement reconciliation is temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (typeof input?.agreementId !== 'string' || !ID_PATTERN.test(input.agreementId)) invalid('Agreement is invalid');
  const grossCents = Number(input.grossCents);
  const adjustmentCents = Number(input.adjustmentCents ?? 0);
  if (!Number.isInteger(grossCents) || grossCents < 0) invalid('Gross cents is invalid');
  if (!Number.isInteger(adjustmentCents)) invalid('Adjustment cents is invalid');
  const periodLabel = textField(input.periodLabel, 'Period label', {min: 1, max: 80});
  const exportDuplicateGuard = textField(input.exportDuplicateGuard, 'Export guard', {min: 8, max: 120});
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const agreement = await database.prepare(
    'SELECT id FROM artisan_agreements WHERE id=? AND participant_id=?'
  ).bind(input.agreementId, input.participantId).first();
  if (!agreement) throw new HttpError(404, 'Agreement not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-settlement-reconciliation.v1',
    participant_id: participant.id, agreement_id: agreement.id, period_label: periodLabel,
    gross_cents: grossCents, adjustment_cents: adjustmentCents, status: 'RECONCILED',
    export_duplicate_guard: exportDuplicateGuard, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-settlement-reconciliation.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reconciliationId = `artisan-set-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ecc-${(await sha256Hex(`${input.requestId}\nsettle`)).slice(0, 32)}`;
  const result = {
    reconciliation_id: reconciliationId, participant_id: participant.id, agreement_id: agreement.id,
    period_label: periodLabel, gross_cents: grossCents, adjustment_cents: adjustmentCents,
    status: 'RECONCILED', live_payment_executed: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_settlement_reconciliations(
          id,participant_id,agreement_id,period_label,gross_cents,adjustment_cents,status,export_duplicate_guard,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,?,'RECONCILED',?,'CATHOLIC',?)`
      ).bind(reconciliationId, participant.id, agreement.id, periodLabel, grossCents, adjustmentCents, exportDuplicateGuard, contentHash),
      database.prepare(
        `INSERT INTO artisan_enabling_control_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'RECONCILE_SETTLEMENT',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error?.message || error).includes('UNIQUE') || String(error?.message || error).includes('unique')) {
      throw new HttpError(409, 'Settlement export duplicate blocked');
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function reportArtisanPrivacyIncident(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Privacy incidents are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  let participantId = null;
  if (input.participantId != null && input.participantId !== '') {
    if (typeof input.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
    const participant = await database.prepare(
      'SELECT id,account_subject FROM artisan_participants WHERE id=?'
    ).bind(input.participantId).first();
    if (!participant) throw new HttpError(404, 'Participant not found');
    if (!isOwner(actor) && actor.subject !== participant.account_subject) {
      throw new HttpError(403, 'Privacy incident is not allowed');
    }
    participantId = participant.id;
  } else if (!isOwner(actor)) {
    throw new HttpError(403, 'Privacy incident is not allowed');
  }
  const summary = textField(input.summary, 'Summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-privacy-incident.v1',
    participant_id: participantId, summary, status: 'ROUTED',
    human_appeal_available: true, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-privacy-incident.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const incidentId = `artisan-prv-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ecc-${(await sha256Hex(`${input.requestId}\nprivacy`)).slice(0, 32)}`;
  const result = {
    incident_id: incidentId, participant_id: participantId, status: 'ROUTED',
    human_appeal_available: true, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_privacy_incidents(
        id,participant_id,summary,status,human_appeal_available,faith_scope,content_hash
      ) VALUES(?,?,?,'ROUTED',1,'CATHOLIC',?)`
    ).bind(incidentId, participantId, summary, contentHash),
    database.prepare(
      `INSERT INTO artisan_enabling_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REPORT_PRIVACY_INCIDENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function templateRow(row) {
  return {
    template_id: row.id,
    title: row.title,
    content_classification: row.content_classification,
    steps_summary: row.steps_summary,
    kit_items_summary: row.kit_items_summary,
    accommodations_summary: row.accommodations_summary,
    status: row.status,
    template_version: Number(row.template_version),
    live_email_sent: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanAssignmentTemplates(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Assignment templates are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await database.prepare(
    `SELECT id,title,content_classification,steps_summary,kit_items_summary,accommodations_summary,
            status,template_version,faith_scope
     FROM artisan_assignment_templates
     WHERE status='APPROVED' AND faith_scope='CATHOLIC' AND content_classification IN ('NEUTRAL','CATHOLIC')
     ORDER BY created_at DESC, id DESC LIMIT 20`
  ).all();
  const items = (listed.results || []).map(templateRow);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, items};
}

export async function getArtisanAssignmentTemplate(database, templateId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Assignment templates are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof templateId !== 'string' || !ID_PATTERN.test(templateId)) invalid('Template is invalid');
  const row = await database.prepare(
    `SELECT id,title,content_classification,steps_summary,kit_items_summary,accommodations_summary,
            status,template_version,faith_scope
     FROM artisan_assignment_templates WHERE id=? AND status='APPROVED'`
  ).bind(templateId).first();
  if (!row) throw new HttpError(404, 'Assignment template not found');
  if (row.content_classification === 'JEWISH') throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  return templateRow(row);
}

function reservationRow(row) {
  return {
    reservation_id: row.id,
    template_id: row.template_id,
    sku_label: row.sku_label,
    quantity: Number(row.quantity),
    status: row.status,
    live_email_sent: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanMaterialReservations(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Material reservations are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await database.prepare(
    `SELECT id,template_id,sku_label,quantity,status,faith_scope
     FROM artisan_material_reservations WHERE faith_scope='CATHOLIC'
     ORDER BY created_at DESC, id DESC LIMIT 20`
  ).all();
  const items = (listed.results || []).map(reservationRow);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, items};
}

export async function getArtisanMaterialReservation(database, reservationId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Material reservations are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof reservationId !== 'string' || !ID_PATTERN.test(reservationId)) invalid('Reservation is invalid');
  const row = await database.prepare(
    `SELECT id,template_id,sku_label,quantity,status,faith_scope
     FROM artisan_material_reservations WHERE id=?`
  ).bind(reservationId).first();
  if (!row) throw new HttpError(404, 'Material reservation not found');
  return reservationRow(row);
}

function incidentRow(row) {
  return {
    incident_id: row.id,
    status: row.status,
    human_appeal_available: Number(row.human_appeal_available) === 1,
    live_email_sent: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanPrivacyIncidents(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Privacy incidents are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  let listed;
  if (isOwner(actor)) {
    listed = await database.prepare(
      `SELECT id,status,human_appeal_available,faith_scope
       FROM artisan_privacy_incidents WHERE faith_scope='CATHOLIC'
       ORDER BY created_at DESC, id DESC LIMIT 20`
    ).all();
  } else {
    listed = await database.prepare(
      `SELECT i.id,i.status,i.human_appeal_available,i.faith_scope
       FROM artisan_privacy_incidents i
       JOIN artisan_participants p ON p.id=i.participant_id
       WHERE p.account_subject=? AND i.faith_scope='CATHOLIC'
       ORDER BY i.created_at DESC, i.id DESC LIMIT 20`
    ).bind(actor.subject).all();
  }
  const items = (listed.results || []).map(incidentRow);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, human_appeal_available: true, items};
}

export async function getArtisanPrivacyIncident(database, incidentId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Privacy incidents are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof incidentId !== 'string' || !ID_PATTERN.test(incidentId)) invalid('Incident is invalid');
  const row = await database.prepare(
    `SELECT i.id,i.status,i.human_appeal_available,i.faith_scope,p.account_subject
     FROM artisan_privacy_incidents i
     LEFT JOIN artisan_participants p ON p.id=i.participant_id
     WHERE i.id=?`
  ).bind(incidentId).first();
  if (!row) throw new HttpError(404, 'Privacy incident not found');
  if (!isOwner(actor) && actor.subject !== row.account_subject) {
    throw new HttpError(403, 'Privacy incident is not allowed');
  }
  return incidentRow(row);
}

function settlementRow(row) {
  return {
    reconciliation_id: row.id,
    participant_id: row.participant_id,
    agreement_id: row.agreement_id,
    period_label: row.period_label,
    gross_cents: Number(row.gross_cents),
    adjustment_cents: Number(row.adjustment_cents),
    status: row.status,
    live_payment_executed: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanSettlements(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Settlement reconciliation is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  let listed;
  if (isOwner(actor)) {
    listed = await database.prepare(
      `SELECT id,participant_id,agreement_id,period_label,gross_cents,adjustment_cents,status,faith_scope
       FROM artisan_settlement_reconciliations WHERE faith_scope='CATHOLIC'
       ORDER BY created_at DESC, id DESC LIMIT 20`
    ).all();
  } else {
    listed = await database.prepare(
      `SELECT s.id,s.participant_id,s.agreement_id,s.period_label,s.gross_cents,s.adjustment_cents,s.status,s.faith_scope
       FROM artisan_settlement_reconciliations s
       JOIN artisan_participants p ON p.id=s.participant_id
       WHERE p.account_subject=? AND s.faith_scope='CATHOLIC'
       ORDER BY s.created_at DESC, s.id DESC LIMIT 20`
    ).bind(actor.subject).all();
  }
  const items = (listed.results || []).map(settlementRow);
  return {state: items.length ? 'ready' : 'empty', live_payment_executed: false, items};
}

export async function getArtisanSettlement(database, reconciliationId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Settlement reconciliation is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  if (typeof reconciliationId !== 'string' || !ID_PATTERN.test(reconciliationId)) invalid('Settlement is invalid');
  const row = await database.prepare(
    `SELECT s.id,s.participant_id,s.agreement_id,s.period_label,s.gross_cents,s.adjustment_cents,s.status,s.faith_scope,p.account_subject
     FROM artisan_settlement_reconciliations s
     JOIN artisan_participants p ON p.id=s.participant_id
     WHERE s.id=?`
  ).bind(reconciliationId).first();
  if (!row) throw new HttpError(404, 'Settlement reconciliation not found');
  if (!isOwner(actor) && actor.subject !== row.account_subject) {
    throw new HttpError(403, 'Settlement reconciliation is not allowed');
  }
  return settlementRow(row);
}

export async function listArtisanPrivacyIncidentsForOwner(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Privacy incidents are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT i.id,i.participant_id,i.summary,i.status,i.human_appeal_available
     FROM artisan_privacy_incidents i
     LEFT JOIN artisan_participants p ON p.id=i.participant_id
     WHERE i.participant_id IS NULL OR p.account_subject=?
     ORDER BY i.created_at DESC,i.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      incident_id: row.id,
      participant_id: row.participant_id,
      summary: row.summary,
      status: row.status,
      human_appeal_available: Number(row.human_appeal_available) === 1,
      live_email_sent: false
    }))
  };
}
