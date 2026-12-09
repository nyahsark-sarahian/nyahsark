import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const REGION_PATTERN = /^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/;
const COVERAGES = new Set(['BAPTISM', 'CONFIRMATION', 'MARRIAGE', 'DEATH', 'MULTI']);
const CERT_TYPES = new Set(['BAPTISM', 'CONFIRMATION', 'MARRIAGE', 'DEATH', 'OTHER']);
const AUTHORITIES = new Set(['SELF', 'PARENT_GUARDIAN', 'SPOUSE', 'LEGAL_REP', 'CLERGY', 'OTHER']);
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM sacramental_records_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Sacramental records retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishSacramentalCustodian(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacramental custodians are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Sacramental custodian authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.regionCode !== 'string' || !REGION_PATTERN.test(input.regionCode)) invalid('Region is invalid');
  if (typeof input?.registerCoverage !== 'string' || !COVERAGES.has(input.registerCoverage)) invalid('Register coverage is invalid');
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  const dioceseLabel = textField(input.dioceseLabel, 'Diocese label', {min: 1, max: 160});
  const contactSummary = textField(input.contactSummary, 'Contact summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-custodian.v1',
    public_slug: input.publicSlug,
    display_name: displayName,
    diocese_label: dioceseLabel,
    region_code: input.regionCode,
    register_coverage: input.registerCoverage,
    contact_summary: contactSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-custodian-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const custodianId = `sac-cus-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sac-cmd-${(await sha256Hex(`${input.requestId}\ncustodian`)).slice(0, 32)}`;
  const result = {
    custodian_id: custodianId,
    public_slug: input.publicSlug,
    display_name: displayName,
    diocese_label: dioceseLabel,
    region_code: input.regionCode,
    register_coverage: input.registerCoverage,
    contact_summary: contactSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacramental_custodians(
        id,public_slug,display_name,diocese_label,region_code,register_coverage,contact_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(custodianId, input.publicSlug, displayName, dioceseLabel, input.regionCode, input.registerCoverage, contactSummary, contentHash),
    database.prepare(
      `INSERT INTO sacramental_records_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_CUSTODIAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function locateSacramentalCustodians(database, {regionCode, registerCoverage} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Sacramental custodians are temporarily unavailable');
  if (regionCode !== undefined && (typeof regionCode !== 'string' || !REGION_PATTERN.test(regionCode))) {
    invalid('Region is invalid');
  }
  if (registerCoverage !== undefined && (typeof registerCoverage !== 'string' || !COVERAGES.has(registerCoverage))) {
    invalid('Register coverage is invalid');
  }
  let sql = `SELECT id AS custodian_id,public_slug,display_name,diocese_label,region_code,register_coverage,contact_summary,status,faith_scope
             FROM sacramental_custodians WHERE status='PUBLISHED'`;
  const binds = [];
  if (regionCode) {
    sql += ' AND region_code=?';
    binds.push(regionCode);
  }
  if (registerCoverage) {
    sql += ` AND (register_coverage=? OR register_coverage='MULTI')`;
    binds.push(registerCoverage);
  }
  sql += ' ORDER BY diocese_label,display_name,id';
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return {
    items: rows?.results || [],
    faith_scope: 'CATHOLIC',
    person_match_returned: false
  };
}

export async function submitSacramentalRecordRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacramental record requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.certificateType !== 'string' || !CERT_TYPES.has(input.certificateType)) invalid('Certificate type is invalid');
  if (typeof input?.authorityBasis !== 'string' || !AUTHORITIES.has(input.authorityBasis)) invalid('Authority basis is invalid');
  if (!Number.isSafeInteger(input?.eventYear) || input.eventYear < 1500 || input.eventYear > 2100) invalid('Event year is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Sacramental request authorization required');
  }
  let custodianId = null;
  if (input.custodianId !== undefined && input.custodianId !== null && input.custodianId !== '') {
    if (typeof input.custodianId !== 'string' || !ID_PATTERN.test(input.custodianId)) invalid('Custodian is invalid');
    const custodian = await database.prepare(
      `SELECT id,status FROM sacramental_custodians WHERE id=?`
    ).bind(input.custodianId).first();
    if (!custodian || custodian.status !== 'PUBLISHED') throw new HttpError(404, 'Sacramental custodian not found');
    custodianId = custodian.id;
  }
  const subjectGivenName = textField(input.subjectGivenName, 'Subject given name', {min: 1, max: 80});
  const subjectFamilyName = textField(input.subjectFamilyName, 'Subject family name', {min: 1, max: 80});
  const purposeSummary = textField(input.purposeSummary, 'Purpose summary', {min: 1, max: 400});
  const consentVersion = textField(input.consentVersion, 'Consent version', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-record-request.v1',
    requester_subject: requester,
    custodian_id: custodianId,
    certificate_type: input.certificateType,
    subject_given_name: subjectGivenName,
    subject_family_name: subjectFamilyName,
    event_year: input.eventYear,
    purpose_summary: purposeSummary,
    authority_basis: input.authorityBasis,
    consent_version: consentVersion,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-record-request-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const recordRequestId = `sac-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sac-cmd-${(await sha256Hex(`${input.requestId}\nrequest`)).slice(0, 32)}`;
  const result = {
    record_request_id: recordRequestId,
    requester_subject: requester,
    custodian_id: custodianId,
    certificate_type: input.certificateType,
    subject_given_name: subjectGivenName,
    subject_family_name: subjectFamilyName,
    event_year: input.eventYear,
    purpose_summary: purposeSummary,
    authority_basis: input.authorityBasis,
    consent_version: consentVersion,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    register_contents_exposed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacramental_record_requests(
        id,requester_subject,custodian_id,certificate_type,subject_given_name,subject_family_name,
        event_year,purpose_summary,authority_basis,consent_version,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(
      recordRequestId, requester, custodianId, input.certificateType, subjectGivenName, subjectFamilyName,
      input.eventYear, purposeSummary, input.authorityBasis, consentVersion, contentHash
    ),
    database.prepare(
      `INSERT INTO sacramental_records_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getSacramentalRecordRequest(database, recordRequestId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Sacramental record requests are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof recordRequestId !== 'string' || !ID_PATTERN.test(recordRequestId)) invalid('Request is invalid');
  const row = await database.prepare(
    `SELECT id AS record_request_id,requester_subject,custodian_id,certificate_type,subject_given_name,subject_family_name,
            event_year,purpose_summary,authority_basis,consent_version,status,faith_scope,content_hash,created_at
     FROM sacramental_record_requests WHERE id=?`
  ).bind(recordRequestId).first();
  if (!row) throw new HttpError(404, 'Sacramental record request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'Sacramental request authorization required');
  }
  return {...row, register_contents_exposed: false};
}
