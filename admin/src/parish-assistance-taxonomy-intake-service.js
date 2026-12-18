import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const DELEGATION_TTL_SECONDS = 86_400 * 30;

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

function subject(value, label = 'Subject') {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid(`${label} is invalid`);
  }
  return value;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_taxonomy_intake_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish intake retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createParishAssistanceDelegation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance delegation is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const grantorSubject = subject(input.grantorSubject || actor.subject, 'Grantor subject');
  if (actor.subject !== actor.ownerSubject && actor.subject !== grantorSubject) {
    throw new HttpError(403, 'Delegation grantor authorization required');
  }
  const delegateSubject = subject(input.delegateSubject, 'Delegate subject');
  if (grantorSubject === delegateSubject) invalid('Delegate cannot be the grantor');
  const subjectLabel = textField(input.subjectLabel || 'Assistance subject', 'Subject label', {min: 1, max: 120});
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const expiresAt = Number.isSafeInteger(input?.expiresAt) && input.expiresAt > now
    ? input.expiresAt
    : now + DELEGATION_TTL_SECONDS;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-delegation.v1',
    grantor_subject: grantorSubject,
    delegate_subject: delegateSubject,
    subject_label: subjectLabel,
    status: 'ACTIVE',
    expires_at: expiresAt,
    family_relationship_authority: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-delegation-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `paxdel-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxincmd-${(await sha256Hex(`${input.requestId}\ndelegation`)).slice(0, 32)}`;
  const result = {
    delegation_id: id,
    grantor_subject: grantorSubject,
    delegate_subject: delegateSubject,
    subject_label: subjectLabel,
    status: 'ACTIVE',
    expires_at: expiresAt,
    family_relationship_authority: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_assistance_delegations(
        id,grantor_subject,delegate_subject,subject_label,status,expires_at,content_hash
      ) VALUES(?,?,?,?,'ACTIVE',?,?)`
    ).bind(id, grantorSubject, delegateSubject, subjectLabel, expiresAt, contentHash),
    database.prepare(
      `INSERT INTO parish_taxonomy_intake_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_DELEGATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function revokeParishAssistanceDelegation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance delegation is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.delegationId !== 'string' || !ID_PATTERN.test(input.delegationId)) {
    invalid('Delegation is invalid');
  }
  const row = await database.prepare(
    'SELECT id,grantor_subject,delegate_subject,status FROM parish_assistance_delegations WHERE id=?'
  ).bind(input.delegationId).first();
  if (!row) throw new HttpError(404, 'Delegation not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.grantor_subject) {
    throw new HttpError(403, 'Delegation grantor authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-delegation-revoke.v1',
    delegation_id: row.id,
    status: 'REVOKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-delegation-revoke-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (row.status !== 'ACTIVE') throw new HttpError(409, 'Delegation is not active');
  const commandId = `paxincmd-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    delegation_id: row.id,
    status: 'REVOKED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_assistance_delegations
       SET status='REVOKED',content_hash=?,updated_at=unixepoch() WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, row.id),
    database.prepare(
      `INSERT INTO parish_taxonomy_intake_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_DELEGATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

async function resolveTaxonomyCategory(database, categoryId) {
  const category = await database.prepare(
    `SELECT c.id,c.taxonomy_version_id,c.stable_code,c.intake_schema_json,v.status AS version_status,
            v.live_routing_enabled
     FROM parish_service_taxonomy_categories c
     JOIN parish_service_taxonomy_versions v ON v.id=c.taxonomy_version_id
     WHERE c.id=?`
  ).bind(categoryId).first();
  if (!category || category.version_status !== 'PUBLISHED') {
    throw new HttpError(404, 'Taxonomy category not found');
  }
  return category;
}

export async function createParishTaxonomyIntakeDraft(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance intake is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.taxonomyCategoryId !== 'string' || !ID_PATTERN.test(input.taxonomyCategoryId)) {
    invalid('Taxonomy category is invalid');
  }
  if (input.clientEligibilityClaimed === true) {
    throw new HttpError(400, 'Client eligibility claim is not authority');
  }
  const category = await resolveTaxonomyCategory(database, input.taxonomyCategoryId);
  const intake = JSON.parse(category.intake_schema_json);
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const preferredContactWindow = input.preferredContactWindow == null || input.preferredContactWindow === ''
    ? null
    : textField(input.preferredContactWindow, 'Preferred contact window', {min: 1, max: 120});
  if (intake.required_fields?.includes('summary') && !summary) invalid('Summary is required');
  const forSelf = input.forSelf !== false;
  const requesterSubject = subject(input.requesterSubject || actor.subject, 'Requester subject');
  if (actor.subject !== actor.ownerSubject && actor.subject !== requesterSubject) {
    throw new HttpError(403, 'Intake requester authorization required');
  }
  let subjectSubject = requesterSubject;
  let delegationId = null;
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  if (!forSelf) {
    if (typeof input?.delegationId !== 'string' || !ID_PATTERN.test(input.delegationId)) {
      invalid('Delegation is required when requesting for another person');
    }
    const delegation = await database.prepare(
      `SELECT id,grantor_subject,delegate_subject,status,expires_at
       FROM parish_assistance_delegations WHERE id=?`
    ).bind(input.delegationId).first();
    if (!delegation) throw new HttpError(404, 'Delegation not found');
    if (delegation.status !== 'ACTIVE') throw new HttpError(409, 'Delegation is not active');
    if (Number(delegation.expires_at) < now) {
      await database.batch([
        database.prepare(
          `UPDATE parish_assistance_delegations SET status='EXPIRED',updated_at=unixepoch()
           WHERE id=? AND status='ACTIVE'`
        ).bind(delegation.id)
      ]);
      throw new HttpError(409, 'Delegation expired');
    }
    if (delegation.delegate_subject !== requesterSubject && actor.subject !== actor.ownerSubject) {
      throw new HttpError(403, 'Delegation does not authorize this requester');
    }
    subjectSubject = subject(input.subjectSubject || delegation.grantor_subject, 'Subject subject');
    delegationId = delegation.id;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-intake.v1',
    taxonomy_category_id: category.id,
    taxonomy_version_id: category.taxonomy_version_id,
    stable_code: category.stable_code,
    requester_subject: requesterSubject,
    subject_subject: subjectSubject,
    for_self: forSelf,
    delegation_id: delegationId,
    summary,
    preferred_contact_window: preferredContactWindow,
    status: 'DRAFT',
    client_eligibility_claimed: false,
    live_routing_enabled: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-intake-draft.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `paxin-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxincmd-${(await sha256Hex(`${input.requestId}\ndraft`)).slice(0, 32)}`;
  const result = {
    intake_request_id: id,
    taxonomy_category_id: category.id,
    taxonomy_version_id: category.taxonomy_version_id,
    stable_code: category.stable_code,
    requester_subject: requesterSubject,
    subject_subject: subjectSubject,
    for_self: forSelf,
    delegation_id: delegationId,
    summary,
    preferred_contact_window: preferredContactWindow,
    status: 'DRAFT',
    client_eligibility_claimed: false,
    live_routing_enabled: false,
    protected_details_exposed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_taxonomy_intake_requests(
        id,taxonomy_category_id,taxonomy_version_id,requester_subject,subject_subject,delegation_id,
        for_self,summary,preferred_contact_window,client_eligibility_claimed,status,live_routing_enabled,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,0,'DRAFT',0,?)`
    ).bind(
      id, category.id, category.taxonomy_version_id, requesterSubject, subjectSubject, delegationId,
      forSelf ? 1 : 0, summary, preferredContactWindow, contentHash
    ),
    database.prepare(
      `INSERT INTO parish_taxonomy_intake_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_DRAFT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitParishTaxonomyIntake(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance intake is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.intakeRequestId !== 'string' || !ID_PATTERN.test(input.intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  const row = await database.prepare(
    `SELECT id,requester_subject,status FROM parish_taxonomy_intake_requests WHERE id=?`
  ).bind(input.intakeRequestId).first();
  if (!row) throw new HttpError(404, 'Intake request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'Intake requester authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-intake-submit.v1',
    intake_request_id: row.id,
    status: 'SUBMITTED',
    live_routing_enabled: false,
    assigned: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-intake-submit-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (row.status !== 'DRAFT') throw new HttpError(409, 'Intake request is not a draft');
  const commandId = `paxincmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    intake_request_id: row.id,
    status: 'SUBMITTED',
    live_routing_enabled: false,
    assigned: false,
    notice: 'Submission recorded. Live routing and automatic assignment stay disabled.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_taxonomy_intake_requests
       SET status='SUBMITTED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='DRAFT'`
    ).bind(contentHash, row.id),
    database.prepare(
      `INSERT INTO parish_taxonomy_intake_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getParishTaxonomyIntake(database, intakeRequestId, actor) {
  if (typeof intakeRequestId !== 'string' || !ID_PATTERN.test(intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  const row = await database.prepare(
    `SELECT id,taxonomy_category_id,taxonomy_version_id,requester_subject,subject_subject,delegation_id,
            for_self,summary,preferred_contact_window,status,live_routing_enabled
     FROM parish_taxonomy_intake_requests WHERE id=?`
  ).bind(intakeRequestId).first();
  if (!row) throw new HttpError(404, 'Intake request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'Intake requester authorization required');
  }
  return {
    intake_request_id: row.id,
    taxonomy_category_id: row.taxonomy_category_id,
    taxonomy_version_id: row.taxonomy_version_id,
    requester_subject: row.requester_subject,
    subject_subject: row.subject_subject,
    for_self: Number(row.for_self) === 1,
    delegation_id: row.delegation_id,
    summary: row.summary,
    preferred_contact_window: row.preferred_contact_window,
    status: row.status,
    live_routing_enabled: false,
    protected_details_exposed: false,
    assigned: false
  };
}

export async function listParishAssistanceDelegations(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance delegation is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const grantor = subject(actor.subject, 'Grantor subject');
  const rows = await database.prepare(
    `SELECT id,grantor_subject,delegate_subject,subject_label,status,expires_at
     FROM parish_assistance_delegations
     WHERE grantor_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(grantor).all();
  return {
    family_relationship_authority: false,
    live_routing_enabled: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      delegation_id: row.id,
      grantor_subject: row.grantor_subject,
      delegate_subject: row.delegate_subject,
      subject_label: row.subject_label,
      status: row.status,
      expires_at: Number(row.expires_at),
      family_relationship_authority: false,
      live_routing_enabled: false
    }))
  };
}
