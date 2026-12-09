import {opaqueId} from './bytes.js';
import {actorAllowed, NOTICE_VERSION, PRODUCTIVE_STATES, PROHIBITED_DECISION_BASIS, RULES_VERSION} from './constants.js';
import {HttpError} from './errors.js';
import {seal} from './seal.js';

export function loadApplication(db, id) {
  const row = db.get('SELECT * FROM applications WHERE id = ?', [id]);
  if (!row) throw new HttpError(404, 'not_found');
  return row;
}

export async function transition(db, spec) {
  const run = () => applyTransition(db, spec);
  if (db.inTransaction()) return run();
  return db.transaction(run);
}

function applyTransition(db, spec) {
  const application = loadApplication(db, spec.applicationId);
  if (application.version !== spec.expectedVersion) throw new HttpError(409, 'version_conflict');
  if (PRODUCTIVE_STATES.includes(spec.to)) throw new HttpError(409, 'productive_work_gate');
  if (!actorAllowed(application.state, spec.to, spec.actorRole)) throw new HttpError(403, 'forbidden');
  if (spec.to === 'rejected' && PROHIBITED_DECISION_BASIS.includes(spec.reasonCode)) {
    throw new HttpError(409, 'automated_or_prohibited_basis');
  }
  if (spec.to === 'identity_verified' && spec.reasonCode !== 'manual_accommodation_review') {
    throw new HttpError(409, 'manual_review_required');
  }
  const rule = db.get('SELECT 1 AS ok FROM application_transition_rules WHERE prior_state = ? AND next_state = ?', [application.state, spec.to]);
  if (!rule) throw new HttpError(409, 'illegal_transition');
  db.run(`INSERT INTO application_state_events(
    id, application_id, prior_state, next_state, expected_version, actor_type, actor_id, reason_code,
    note, created_at, correlation_id, rules_version, approval_evidence_id, idempotency_key
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    opaqueId('evt'), application.id, application.state, spec.to, application.version, spec.actorRole,
    spec.actorId, spec.reasonCode, (spec.note || '').slice(0, 240), spec.now, spec.correlationId,
    RULES_VERSION, null, spec.idempotencyKey
  ]);
  const assurance = spec.to === 'identity_verified' ? 'synthetic_not_a_verification' : application.assurance_label;
  const updated = db.run('UPDATE applications SET state = ?, version = version + 1, updated_at = ?, assurance_label = ? WHERE id = ? AND state = ? AND version = ?', [
    spec.to, spec.now, assurance, application.id, application.state, application.version
  ]);
  if (updated.changes !== 1) throw new HttpError(409, 'version_conflict');
  return loadApplication(db, application.id);
}

export async function createDraft(db, env, spec) {
  const existing = db.get('SELECT * FROM applications WHERE applicant_id = ? ORDER BY created_at DESC LIMIT 1', [spec.applicantId]);
  if (existing && !spec.reapply) return existing;
  const id = opaqueId('app');
  db.run(`INSERT INTO applications(
    id, organization_id, applicant_id, version, state, worker_classification, project_interest,
    adult_confirmed, jurisdiction_code, motivation_envelope, assurance_label, created_at, updated_at
  ) VALUES (?, 'org_pending', ?, 1, 'draft', 'pending_legal_review', 'sarahian_rosary', 0, NULL, NULL, 'not_a_verification', ?, ?)`, [
    id, spec.applicantId, spec.now, spec.now
  ]);
  return loadApplication(db, id);
}

export async function patchDraft(db, env, application, body) {
  if (!['draft', 'email_verified', 'notices_presented', 'consents_recorded'].includes(application.state)) {
    throw new HttpError(409, 'invalid_state');
  }
  let adult = application.adult_confirmed;
  let jurisdiction = application.jurisdiction_code;
  let motivation = application.motivation_envelope;
  if (body.adultConfirmed !== undefined) {
    if (body.adultConfirmed !== true) throw new HttpError(409, 'minor_path_unavailable');
    adult = 1;
  }
  if (body.jurisdiction !== undefined) {
    if (!/^[A-Z]{2}(-[A-Z0-9]{1,3})?$/.test(body.jurisdiction) && body.jurisdiction !== 'OTHER') {
      throw new HttpError(400, 'invalid_request');
    }
    jurisdiction = body.jurisdiction;
  }
  if (!faithConsentCurrent(db, application.id)) {
    motivation = null;
  } else if (body.motivation !== undefined) {
    const allowed = ['faith', 'experience', 'both', 'prefer_not_to_say'];
    if (!allowed.includes(body.motivation)) throw new HttpError(400, 'invalid_request');
    const envelope = await seal(env, 'applications', application.id, 'motivation', {value: body.motivation});
    motivation = JSON.stringify(envelope);
  }
  db.run('UPDATE applications SET adult_confirmed = ?, jurisdiction_code = ?, motivation_envelope = ?, updated_at = ? WHERE id = ?', [
    adult, jurisdiction, motivation, body.now, application.id
  ]);
  return loadApplication(db, application.id);
}

export function faithConsentCurrent(db, applicationId) {
  const row = db.get(`SELECT id FROM application_consents
    WHERE application_id = ? AND consent_key = 'faith_motivation' AND granted = 1 AND notice_version = ?
    LIMIT 1`, [applicationId, NOTICE_VERSION]);
  return Boolean(row);
}

export function recordConsents(db, application, keys, now) {
  const required = ['privacy_notice', 'application_processing'];
  const optional = ['faith_motivation'];
  if (!Array.isArray(keys) || keys.some((key) => ![...required, ...optional].includes(key))) {
    throw new HttpError(400, 'invalid_request');
  }
  if (!required.every((key) => keys.includes(key))) throw new HttpError(409, 'consent_required');
  for (const key of keys) {
    const existing = db.get('SELECT id FROM application_consents WHERE application_id = ? AND consent_key = ? AND notice_version = ? AND granted = 1', [
      application.id, key, NOTICE_VERSION
    ]);
    if (existing) continue;
    db.run('INSERT INTO application_consents(id, application_id, consent_key, granted, notice_version, created_at) VALUES (?, ?, ?, 1, ?, ?)', [
      opaqueId('con'), application.id, key, NOTICE_VERSION, now
    ]);
  }
}

export function queueNotice(db, recipientRef, now) {
  db.run('INSERT INTO notification_outbox(id, recipient_ref, template_key, subject, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    opaqueId('ntf'), recipientRef, 'action_needed', "Nyah's Ark Contributor Application",
    'Sign in to Nyah\'s Ark Contributor Application to view a request.', 'sink', now
  ]);
}

export function projectApplication(application, role) {
  const base = {
    id: application.id,
    state: application.state,
    version: application.version,
    workerClassification: application.worker_classification,
    projectInterest: application.project_interest,
    assuranceLabel: application.assurance_label,
    synthetic: true
  };
  if (role === 'skills_reviewer') {
    return base;
  }
  if (['identity_compliance_reviewer', 'privacy_officer', 'superadmin', 'security_auditor', 'read_only_auditor'].includes(role)) {
    return {
      ...base,
      adultConfirmed: application.adult_confirmed === 1,
      jurisdiction: application.jurisdiction_code,
      motivation: application.motivation_envelope ? {restricted: true} : null
    };
  }
  if (role === 'applicant') return {...base, adultConfirmed: application.adult_confirmed === 1, jurisdiction: application.jurisdiction_code};
  throw new HttpError(404, 'not_found');
}
