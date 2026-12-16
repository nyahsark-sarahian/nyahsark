import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const OBJECT_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,199}$/;
const RECORD_TYPES = new Set([
  'BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT', 'PHOTO', 'VIDEO', 'OTHER'
]);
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

async function requireActiveMembership(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

export async function createFamilyArchiveRecord(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family archive is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.recordType !== 'string' || !RECORD_TYPES.has(input.recordType)) invalid('Record type is invalid');
  const uploader = subject(input.uploadedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== uploader) {
    throw new HttpError(403, 'Family archive authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, uploader);
  const family = await database.prepare(
    `SELECT id,status FROM family_spaces WHERE id=?`
  ).bind(input.familyId).first();
  if (!family || family.status !== 'ACTIVE') throw new HttpError(404, 'Family space not found');
  let personId = null;
  if (input.personId != null && input.personId !== '') {
    if (typeof input.personId !== 'string' || !ID_PATTERN.test(input.personId)) invalid('Person is invalid');
    const person = await database.prepare(
      `SELECT id,family_id FROM family_people WHERE id=?`
    ).bind(input.personId).first();
    if (!person || person.family_id !== input.familyId) throw new HttpError(404, 'Family person not found');
    personId = input.personId;
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const note = textField(input.note, 'Note', {min: 1, max: 400});
  let objectKey = null;
  if (input.objectKey != null && input.objectKey !== '') {
    if (typeof input.objectKey !== 'string' || !OBJECT_KEY_PATTERN.test(input.objectKey)) invalid('Object key is invalid');
    objectKey = input.objectKey;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-archive-record.v1',
    family_id: input.familyId,
    person_id: personId,
    record_type: input.recordType,
    title,
    object_key: objectKey,
    note,
    uploaded_by_subject: uploader,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-archive-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_archive_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family archive retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const recordId = `fam-arch-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-archcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    record_id: recordId,
    family_id: input.familyId,
    person_id: personId,
    record_type: input.recordType,
    title,
    object_key: objectKey,
    note,
    uploaded_by_subject: uploader,
    status: 'ACTIVE',
    ...(input.scopeKind === 'HOUSEHOLD' ? {scope_kind: 'HOUSEHOLD'} : {}),
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_archive_records(
        id,family_id,person_id,record_type,title,object_key,note,uploaded_by_subject,status,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'ACTIVE',?)`
    ).bind(recordId, input.familyId, personId, input.recordType, title, objectKey, note, uploader, contentHash),
    database.prepare(
      `INSERT INTO family_archive_commands(id,family_id,record_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE_RECORD',?)`
    ).bind(commandId, input.familyId, recordId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFamilyArchiveRecords(database, familyId, actor, {recordType} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Family archive is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family space not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, familyId, actor.subject);
  if (recordType != null && recordType !== '' && !RECORD_TYPES.has(recordType)) invalid('Record type is invalid');
  const rows = recordType
    ? await database.prepare(
      `SELECT id,person_id,record_type,title,object_key,note,uploaded_by_subject,status,created_at
       FROM family_archive_records WHERE family_id=? AND record_type=? AND status='ACTIVE'
       ORDER BY created_at DESC,id ASC LIMIT 100`
    ).bind(familyId, recordType).all()
    : await database.prepare(
      `SELECT id,person_id,record_type,title,object_key,note,uploaded_by_subject,status,created_at
       FROM family_archive_records WHERE family_id=? AND status='ACTIVE'
       ORDER BY created_at DESC,id ASC LIMIT 100`
    ).bind(familyId).all();
  return {
    family_id: familyId,
    items: (rows?.results || []).map((row) => ({
      record_id: row.id,
      person_id: row.person_id || null,
      record_type: row.record_type,
      title: row.title,
      object_key: row.object_key || null,
      note: row.note,
      uploaded_by_subject: row.uploaded_by_subject,
      status: row.status,
      created_at: Number(row.created_at)
    }))
  };
}
