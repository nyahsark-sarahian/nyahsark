import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const REGION_PATTERN = /^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/;
const FOCUS_AREAS = new Set(['POVERTY', 'HOUSING', 'HEALTH', 'EDUCATION', 'REFUGEE', 'DISASTER', 'FAMILY', 'OTHER']);
const PROGRAM_KINDS = new Set(['ASSISTANCE', 'GIVING', 'VOLUNTEER', 'OTHER']);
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
    'SELECT request_hash,result_json FROM charity_navigator_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Charity navigator retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishCatholicCharity(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Catholic charities are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Catholic charity authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.focusArea !== 'string' || !FOCUS_AREAS.has(input.focusArea)) invalid('Focus area is invalid');
  if (typeof input?.regionCode !== 'string' || !REGION_PATTERN.test(input.regionCode)) invalid('Region is invalid');
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  const missionSummary = textField(input.missionSummary, 'Mission summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catholic-charity.v1',
    public_slug: input.publicSlug,
    display_name: displayName,
    mission_summary: missionSummary,
    focus_area: input.focusArea,
    region_code: input.regionCode,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catholic-charity-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const charityId = `chn-chr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `chn-cmd-${(await sha256Hex(`${input.requestId}\ncharity`)).slice(0, 32)}`;
  const result = {
    charity_id: charityId,
    public_slug: input.publicSlug,
    display_name: displayName,
    mission_summary: missionSummary,
    focus_area: input.focusArea,
    region_code: input.regionCode,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO catholic_charities(
        id,public_slug,display_name,mission_summary,focus_area,region_code,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(charityId, input.publicSlug, displayName, missionSummary, input.focusArea, input.regionCode, contentHash),
    database.prepare(
      `INSERT INTO charity_navigator_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_CHARITY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCatholicCharities(database, {focusArea, regionCode} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Catholic charities are temporarily unavailable');
  if (focusArea !== undefined && (typeof focusArea !== 'string' || !FOCUS_AREAS.has(focusArea))) invalid('Focus area is invalid');
  if (regionCode !== undefined && (typeof regionCode !== 'string' || !REGION_PATTERN.test(regionCode))) invalid('Region is invalid');
  let sql = `SELECT id AS charity_id,public_slug,display_name,mission_summary,focus_area,region_code,status,faith_scope
             FROM catholic_charities WHERE status='PUBLISHED'`;
  const binds = [];
  if (focusArea) { sql += ' AND focus_area=?'; binds.push(focusArea); }
  if (regionCode) { sql += ' AND region_code=?'; binds.push(regionCode); }
  sql += ' ORDER BY display_name,id';
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}

export async function publishCharityProgram(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Charity programs are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Charity program authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.charityId !== 'string' || !ID_PATTERN.test(input.charityId)) invalid('Charity is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.programKind !== 'string' || !PROGRAM_KINDS.has(input.programKind)) invalid('Program kind is invalid');
  const charity = await database.prepare(
    `SELECT id,status FROM catholic_charities WHERE id=?`
  ).bind(input.charityId).first();
  if (!charity || charity.status !== 'PUBLISHED') throw new HttpError(404, 'Catholic charity not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-program.v1',
    charity_id: charity.id,
    public_slug: input.publicSlug,
    title,
    program_kind: input.programKind,
    summary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-program-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const programId = `chn-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `chn-cmd-${(await sha256Hex(`${input.requestId}\nprogram`)).slice(0, 32)}`;
  const result = {
    program_id: programId,
    charity_id: charity.id,
    public_slug: input.publicSlug,
    title,
    program_kind: input.programKind,
    summary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO charity_programs(
        id,charity_id,public_slug,title,program_kind,summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(programId, charity.id, input.publicSlug, title, input.programKind, summary, contentHash),
    database.prepare(
      `INSERT INTO charity_navigator_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PROGRAM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function compareCatholicCharities(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Charity comparisons are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!Array.isArray(input?.charityIds) || input.charityIds.length < 2 || input.charityIds.length > 5) {
    invalid('Compare requires two to five charities');
  }
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Charity comparison authorization required');
  }
  const uniqueIds = [...new Set(input.charityIds)];
  if (uniqueIds.length !== input.charityIds.length) invalid('Compare charity ids must be unique');
  for (const charityId of uniqueIds) {
    if (typeof charityId !== 'string' || !ID_PATTERN.test(charityId)) invalid('Charity is invalid');
  }
  const snapshot = [];
  for (const charityId of uniqueIds.sort()) {
    const charity = await database.prepare(
      `SELECT id AS charity_id,public_slug,display_name,mission_summary,focus_area,region_code
       FROM catholic_charities WHERE id=? AND status='PUBLISHED'`
    ).bind(charityId).first();
    if (!charity) throw new HttpError(404, 'Catholic charity not found');
    snapshot.push(charity);
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-comparison.v1',
    requester_subject: requester,
    charity_ids: uniqueIds.sort(),
    snapshot
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-compare-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const comparisonId = `chn-cmp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `chn-cmd-${(await sha256Hex(`${input.requestId}\ncompare`)).slice(0, 32)}`;
  const result = {
    comparison_id: comparisonId,
    requester_subject: requester,
    charities: snapshot,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO charity_comparison_snapshots(
        id,requester_subject,charity_ids_json,snapshot_json,faith_scope,content_hash
      ) VALUES(?,?,?,?,'CATHOLIC',?)`
    ).bind(comparisonId, requester, JSON.stringify(uniqueIds.sort()), JSON.stringify(snapshot), contentHash),
    database.prepare(
      `INSERT INTO charity_navigator_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'COMPARE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitCharityAssistanceInquiry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Charity assistance inquiries are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Charity inquiry authorization required');
  }
  let charityId = null;
  let programId = null;
  if (input.charityId) {
    if (typeof input.charityId !== 'string' || !ID_PATTERN.test(input.charityId)) invalid('Charity is invalid');
    const charity = await database.prepare(
      `SELECT id,status FROM catholic_charities WHERE id=?`
    ).bind(input.charityId).first();
    if (!charity || charity.status !== 'PUBLISHED') throw new HttpError(404, 'Catholic charity not found');
    charityId = charity.id;
  }
  if (input.programId) {
    if (typeof input.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
    const program = await database.prepare(
      `SELECT id,charity_id,status FROM charity_programs WHERE id=?`
    ).bind(input.programId).first();
    if (!program || program.status !== 'PUBLISHED') throw new HttpError(404, 'Charity program not found');
    if (charityId && program.charity_id !== charityId) invalid('Program does not belong to the selected charity');
    programId = program.id;
    charityId = charityId || program.charity_id;
  }
  const needSummary = textField(input.needSummary, 'Need summary', {min: 1, max: 400});
  const preferredContact = textField(input.preferredContact, 'Preferred contact', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-assistance-inquiry.v1',
    requester_subject: requester,
    charity_id: charityId,
    program_id: programId,
    need_summary: needSummary,
    preferred_contact: preferredContact,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.charity-inquiry-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const inquiryId = `chn-inq-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `chn-cmd-${(await sha256Hex(`${input.requestId}\ninquiry`)).slice(0, 32)}`;
  const result = {
    inquiry_id: inquiryId,
    requester_subject: requester,
    charity_id: charityId,
    program_id: programId,
    need_summary: needSummary,
    preferred_contact: preferredContact,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    eligibility_guaranteed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO charity_assistance_inquiries(
        id,requester_subject,charity_id,program_id,need_summary,preferred_contact,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(inquiryId, requester, charityId, programId, needSummary, preferredContact, contentHash),
    database.prepare(
      `INSERT INTO charity_navigator_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_INQUIRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCharityPrograms(database, {programKind} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Charity programs are temporarily unavailable');
  if (programKind !== undefined && (typeof programKind !== 'string' || !PROGRAM_KINDS.has(programKind))) {
    invalid('Program kind is invalid');
  }
  const rows = programKind
    ? await database.prepare(
      `SELECT id AS program_id,charity_id,public_slug,title,program_kind,summary,status,faith_scope
       FROM charity_programs WHERE status='PUBLISHED' AND program_kind=?
       ORDER BY title,id`
    ).bind(programKind).all()
    : await database.prepare(
      `SELECT id AS program_id,charity_id,public_slug,title,program_kind,summary,status,faith_scope
       FROM charity_programs WHERE status='PUBLISHED'
       ORDER BY program_kind,title,id`
    ).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}
