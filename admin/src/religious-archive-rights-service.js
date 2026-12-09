import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const ASSERTION_REVIEW = {
  ASSERTED: ['REVIEW', 'DISPUTED', 'INSUFFICIENT_EVIDENCE', 'UNKNOWN', 'WITHDRAWN'],
  REVIEW: ['VERIFIED', 'DISPUTED', 'INSUFFICIENT_EVIDENCE', 'UNKNOWN', 'WITHDRAWN'],
  RESEARCHING: ['ASSERTED', 'DISPUTED', 'INSUFFICIENT_EVIDENCE', 'UNKNOWN', 'WITHDRAWN'],
  UNASSESSED: ['RESEARCHING', 'ASSERTED', 'DISPUTED', 'INSUFFICIENT_EVIDENCE', 'UNKNOWN', 'WITHDRAWN']
};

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
    'SELECT request_hash,result_json FROM archive_rights_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Archive rights retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerArchiveRightsWork(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive rights works are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Archive rights work registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const workType = textField(input.workType, 'Work type', {min: 1, max: 80});
  const creatorLabel = textField(input.creatorLabel, 'Creator label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-work.v1',
    public_slug: input.publicSlug,
    title,
    work_type: workType,
    creator_label: creatorLabel,
    status: 'REGISTERED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-work-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const workId = `rgt-wrk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nwork`)).slice(0, 32)}`;
  const result = {
    work_id: workId,
    public_slug: input.publicSlug,
    title,
    work_type: workType,
    creator_label: creatorLabel,
    status: 'REGISTERED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_works(
        id,public_slug,title,work_type,creator_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'REGISTERED','CATHOLIC',?)`
    ).bind(workId, input.publicSlug, title, workType, creatorLabel, contentHash),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_WORK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assertArchiveOwnership(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive ownership assertions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ownership assertion requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workId !== 'string' || !ID_PATTERN.test(input.workId)) invalid('Work is invalid');
  if (input.legalOwnershipClaimed === true) invalid('Ownership assertions are never represented as legal ownership');
  const work = await database.prepare(
    `SELECT id,status FROM archive_rights_works WHERE id=?`
  ).bind(input.workId).first();
  if (!work || !['REGISTERED', 'RESEARCHING', 'RESTRICTED'].includes(work.status)) {
    throw new HttpError(404, 'Archive rights work not found');
  }
  const candidateOwnerLabel = textField(input.candidateOwnerLabel, 'Candidate owner label', {min: 1, max: 160});
  const rightType = textField(input.rightType, 'Right type', {min: 1, max: 80});
  const basisSummary = textField(input.basisSummary, 'Basis summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-ownership.v1',
    work_id: work.id,
    candidate_owner_label: candidateOwnerLabel,
    right_type: rightType,
    basis_summary: basisSummary,
    status: 'ASSERTED',
    legal_ownership_claimed: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-ownership-assert.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const assertionId = `rgt-own-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nownership`)).slice(0, 32)}`;
  const result = {
    assertion_id: assertionId,
    work_id: work.id,
    candidate_owner_label: candidateOwnerLabel,
    right_type: rightType,
    basis_summary: basisSummary,
    status: 'ASSERTED',
    legal_ownership_claimed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_ownership_assertions(
        id,work_id,candidate_owner_label,right_type,basis_summary,status,legal_ownership_claimed,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'ASSERTED',0,'CATHOLIC',?)`
    ).bind(assertionId, work.id, candidateOwnerLabel, rightType, basisSummary, contentHash),
    database.prepare(
      `UPDATE archive_rights_works SET status='RESEARCHING' WHERE id=? AND status='REGISTERED'`
    ).bind(work.id),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSERT_OWNERSHIP',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addArchiveOwnershipEvidence(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive ownership evidence is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ownership evidence requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assertionId !== 'string' || !ID_PATTERN.test(input.assertionId)) invalid('Assertion is invalid');
  const assertion = await database.prepare(
    `SELECT id,status FROM archive_rights_ownership_assertions WHERE id=?`
  ).bind(input.assertionId).first();
  if (!assertion || ['SUPERSEDED', 'WITHDRAWN'].includes(assertion.status)) {
    throw new HttpError(404, 'Ownership assertion not found');
  }
  const evidenceSummary = textField(input.evidenceSummary, 'Evidence summary', {min: 1, max: 800});
  const sourceCitation = textField(input.sourceCitation, 'Source citation', {min: 1, max: 400});
  const reliabilityNote = textField(input.reliabilityNote, 'Reliability note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-evidence.v1',
    assertion_id: assertion.id,
    evidence_summary: evidenceSummary,
    source_citation: sourceCitation,
    reliability_note: reliabilityNote,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-evidence-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const evidenceId = `rgt-evd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nevidence`)).slice(0, 32)}`;
  const result = {
    evidence_id: evidenceId,
    assertion_id: assertion.id,
    evidence_summary: evidenceSummary,
    source_citation: sourceCitation,
    reliability_note: reliabilityNote,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_ownership_evidence(
        id,assertion_id,evidence_summary,source_citation,reliability_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(evidenceId, assertion.id, evidenceSummary, sourceCitation, reliabilityNote, contentHash),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_EVIDENCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reviewArchiveOwnershipAssertion(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive ownership review is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ownership review requires human reviewer authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assertionId !== 'string' || !ID_PATTERN.test(input.assertionId)) invalid('Assertion is invalid');
  if (input.legalOwnershipClaimed === true) invalid('Reviewed ownership labels are never legal ownership conclusions');
  const assertion = await database.prepare(
    `SELECT id,status FROM archive_rights_ownership_assertions WHERE id=?`
  ).bind(input.assertionId).first();
  if (!assertion) throw new HttpError(404, 'Ownership assertion not found');
  const allowed = ASSERTION_REVIEW[assertion.status] || [];
  if (!allowed.includes(input.status)) invalid('Ownership review transition is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-ownership-review.v1',
    assertion_id: assertion.id,
    status: input.status,
    legal_ownership_claimed: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-ownership-review-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    assertion_id: assertion.id,
    status: input.status,
    legal_ownership_claimed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE archive_rights_ownership_assertions SET status=? WHERE id=?`
    ).bind(input.status, assertion.id),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVIEW_ASSERTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openArchivePermissionRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive permission requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Permission requests require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workId !== 'string' || !ID_PATTERN.test(input.workId)) invalid('Work is invalid');
  const work = await database.prepare(
    `SELECT id FROM archive_rights_works WHERE id=?`
  ).bind(input.workId).first();
  if (!work) throw new HttpError(404, 'Archive rights work not found');
  const requester = subject(input.requesterSubject || actor.subject);
  const intendedUseSummary = textField(input.intendedUseSummary, 'Intended use summary', {min: 1, max: 800});
  const territoryLabel = textField(input.territoryLabel, 'Territory label', {min: 1, max: 160});
  const termLabel = textField(input.termLabel, 'Term label', {min: 1, max: 160});
  const mediaLabel = textField(input.mediaLabel, 'Media label', {min: 1, max: 160});
  const audienceLabel = textField(input.audienceLabel, 'Audience label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission.v1',
    work_id: work.id,
    requester_subject: requester,
    intended_use_summary: intendedUseSummary,
    territory_label: territoryLabel,
    term_label: termLabel,
    media_label: mediaLabel,
    audience_label: audienceLabel,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const permissionId = `rgt-prm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\npermission`)).slice(0, 32)}`;
  const result = {
    permission_request_id: permissionId,
    work_id: work.id,
    requester_subject: requester,
    intended_use_summary: intendedUseSummary,
    territory_label: territoryLabel,
    term_label: termLabel,
    media_label: mediaLabel,
    audience_label: audienceLabel,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_permission_requests(
        id,work_id,requester_subject,intended_use_summary,territory_label,term_label,media_label,audience_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(
      permissionId, work.id, requester, intendedUseSummary, territoryLabel, termLabel, mediaLabel, audienceLabel, contentHash
    ),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_PERMISSION_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addArchivePermissionMessage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive permission messages are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Permission messages require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.permissionRequestId !== 'string' || !ID_PATTERN.test(input.permissionRequestId)) {
    invalid('Permission request is invalid');
  }
  const permission = await database.prepare(
    `SELECT id,status FROM archive_rights_permission_requests WHERE id=?`
  ).bind(input.permissionRequestId).first();
  if (!permission || ['GRANTED', 'DENIED', 'WITHDRAWN', 'EXPIRED', 'CANCELLED'].includes(permission.status)) {
    throw new HttpError(404, 'Permission request not found');
  }
  const author = subject(input.authorSubject || actor.subject);
  const messageSummary = textField(input.messageSummary, 'Message summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission-message.v1',
    permission_request_id: permission.id,
    author_subject: author,
    message_summary: messageSummary,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission-message-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const messageId = `rgt-msg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nmessage`)).slice(0, 32)}`;
  const result = {
    message_id: messageId,
    permission_request_id: permission.id,
    author_subject: author,
    message_summary: messageSummary,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_request_messages(
        id,request_id_ref,author_subject,message_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(messageId, permission.id, author, messageSummary, contentHash),
    database.prepare(
      `UPDATE archive_rights_permission_requests SET status='NEGOTIATION'
       WHERE id=? AND status IN ('SUBMITTED','AUTHORITY_VERIFICATION','ACKNOWLEDGED','NEEDS_INFORMATION')`
    ).bind(permission.id),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_REQUEST_MESSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function decideArchivePermissionRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive permission decisions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Permission decisions require human rights-agent authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.permissionRequestId !== 'string' || !ID_PATTERN.test(input.permissionRequestId)) {
    invalid('Permission request is invalid');
  }
  if (!['GRANTED', 'DENIED'].includes(input.status)) invalid('Permission decision is invalid');
  const permission = await database.prepare(
    `SELECT id,status FROM archive_rights_permission_requests WHERE id=?`
  ).bind(input.permissionRequestId).first();
  if (!permission || ['GRANTED', 'DENIED', 'WITHDRAWN', 'EXPIRED', 'CANCELLED'].includes(permission.status)) {
    throw new HttpError(404, 'Permission request not found');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission-decide.v1',
    permission_request_id: permission.id,
    status: input.status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-permission-decide-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\ndecide`)).slice(0, 32)}`;
  const result = {
    permission_request_id: permission.id,
    status: input.status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE archive_rights_permission_requests SET status=? WHERE id=?`
    ).bind(input.status, permission.id),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'DECIDE_PERMISSION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerArchiveLicense(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive licenses are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'License registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workId !== 'string' || !ID_PATTERN.test(input.workId)) invalid('Work is invalid');
  if (!['DRAFT', 'REVIEW', 'EXECUTED', 'ACTIVE'].includes(input.status || 'ACTIVE')) invalid('License status is invalid');
  const work = await database.prepare(
    `SELECT id FROM archive_rights_works WHERE id=?`
  ).bind(input.workId).first();
  if (!work) throw new HttpError(404, 'Archive rights work not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const partyLabel = textField(input.partyLabel, 'Party label', {min: 1, max: 160});
  const status = input.status || 'ACTIVE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-license.v1',
    work_id: work.id,
    title,
    party_label: partyLabel,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-license-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const licenseId = `rgt-lic-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nlicense`)).slice(0, 32)}`;
  const result = {
    license_id: licenseId,
    work_id: work.id,
    title,
    party_label: partyLabel,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_licenses(
        id,work_id,title,party_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'CATHOLIC',?)`
    ).bind(licenseId, work.id, title, partyLabel, status, contentHash),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_LICENSE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addArchiveLicenseTerm(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive license terms are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'License terms require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.licenseId !== 'string' || !ID_PATTERN.test(input.licenseId)) invalid('License is invalid');
  if (!['ALLOWED', 'PROHIBITED', 'CONDITIONAL', 'EXPIRED', 'UNRESOLVED'].includes(input.restrictionClass)) {
    invalid('Restriction class is invalid');
  }
  const license = await database.prepare(
    `SELECT id,status FROM archive_rights_licenses WHERE id=?`
  ).bind(input.licenseId).first();
  if (!license || ['EXPIRED', 'TERMINATED', 'SUPERSEDED'].includes(license.status)) {
    throw new HttpError(404, 'Archive license not found');
  }
  const termSummary = textField(input.termSummary, 'Term summary', {min: 1, max: 800});
  const clauseCitation = textField(input.clauseCitation, 'Clause citation', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-license-term.v1',
    license_id: license.id,
    term_summary: termSummary,
    restriction_class: input.restrictionClass,
    clause_citation: clauseCitation,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-license-term-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const termId = `rgt-trm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nterm`)).slice(0, 32)}`;
  const result = {
    term_id: termId,
    license_id: license.id,
    term_summary: termSummary,
    restriction_class: input.restrictionClass,
    clause_citation: clauseCitation,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_license_terms(
        id,license_id,term_summary,restriction_class,clause_citation,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(termId, license.id, termSummary, input.restrictionClass, clauseCitation, contentHash),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_LICENSE_TERM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function runArchiveUseCheck(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive use checks are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Use checks require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.licenseId !== 'string' || !ID_PATTERN.test(input.licenseId)) invalid('License is invalid');
  if (input.legalGuarantee === true) invalid('Use checks never provide a legal guarantee');
  const license = await database.prepare(
    `SELECT id,status FROM archive_rights_licenses WHERE id=?`
  ).bind(input.licenseId).first();
  if (!license) throw new HttpError(404, 'Archive license not found');
  const proposedUseSummary = textField(input.proposedUseSummary, 'Proposed use summary', {min: 1, max: 800});
  const terms = await database.prepare(
    `SELECT restriction_class,term_summary,clause_citation
     FROM archive_rights_license_terms
     WHERE license_id=?
     ORDER BY created_at ASC`
  ).bind(license.id).all();
  const rows = terms.results || [];
  let resultStatus = 'UNRESOLVED';
  if (license.status === 'EXPIRED' || license.status === 'TERMINATED' || license.status === 'SUPERSEDED') {
    resultStatus = 'EXPIRED';
  } else if (rows.some((row) => row.restriction_class === 'PROHIBITED')) {
    resultStatus = 'PROHIBITED';
  } else if (rows.some((row) => row.restriction_class === 'CONDITIONAL')) {
    resultStatus = 'CONDITIONAL';
  } else if (rows.some((row) => row.restriction_class === 'EXPIRED')) {
    resultStatus = 'EXPIRED';
  } else if (rows.length > 0 && rows.every((row) => row.restriction_class === 'ALLOWED')) {
    resultStatus = 'ALLOWED';
  }
  const citedTermsSummary = rows.length
    ? rows.map((row) => `${row.restriction_class}: ${row.term_summary} (${row.clause_citation})`).join(' | ').slice(0, 800)
    : 'No structured terms recorded; unresolved pending human legal review.';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-use-check.v1',
    license_id: license.id,
    proposed_use_summary: proposedUseSummary,
    result_status: resultStatus,
    cited_terms_summary: citedTermsSummary,
    legal_guarantee: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-rights-use-check-run.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const checkId = `rgt-chk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rgt-cmd-${(await sha256Hex(`${input.requestId}\nusecheck`)).slice(0, 32)}`;
  const result = {
    use_check_id: checkId,
    license_id: license.id,
    proposed_use_summary: proposedUseSummary,
    result_status: resultStatus,
    cited_terms_summary: citedTermsSummary,
    legal_guarantee: false,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_rights_use_checks(
        id,license_id,proposed_use_summary,result_status,cited_terms_summary,legal_guarantee,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'RECORDED','CATHOLIC',?)`
    ).bind(checkId, license.id, proposedUseSummary, resultStatus, citedTermsSummary, contentHash),
    database.prepare(
      `INSERT INTO archive_rights_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RUN_USE_CHECK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
