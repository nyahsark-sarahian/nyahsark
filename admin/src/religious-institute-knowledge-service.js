import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const ACCESS_CLASSES = new Set(['PUBLIC', 'MEMBER', 'RESTRICTED']);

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
    'SELECT request_hash,result_json FROM religious_institute_knowledge_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Religious institute knowledge retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerReligiousInstitute(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Religious institutes are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Religious institute registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const name = textField(input.name, 'Name', {min: 1, max: 160});
  const communityLabel = textField(input.communityLabel, 'Community label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.religious-institute.v1',
    public_slug: input.publicSlug,
    name,
    community_label: communityLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.religious-institute-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const instituteId = `rik-ins-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rik-cmd-${(await sha256Hex(`${input.requestId}\ninstitute`)).slice(0, 32)}`;
  const result = {
    institute_id: instituteId,
    public_slug: input.publicSlug,
    name,
    community_label: communityLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO religious_institutes(
        id,public_slug,name,community_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(instituteId, input.publicSlug, name, communityLabel, contentHash),
    database.prepare(
      `INSERT INTO religious_institute_knowledge_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_INSTITUTE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createArchiveCollection(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive collections are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Archive collection authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.instituteId !== 'string' || !ID_PATTERN.test(input.instituteId)) invalid('Institute is invalid');
  if (!ACCESS_CLASSES.has(input.accessClass)) invalid('Access class is invalid');
  const institute = await database.prepare(
    `SELECT id,status FROM religious_institutes WHERE id=?`
  ).bind(input.instituteId).first();
  if (!institute || institute.status !== 'ACTIVE') throw new HttpError(404, 'Religious institute not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const scopeNote = textField(input.scopeNote, 'Scope note', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-collection.v1',
    institute_id: institute.id,
    title,
    scope_note: scopeNote,
    access_class: input.accessClass,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-collection-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const collectionId = `rik-col-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rik-cmd-${(await sha256Hex(`${input.requestId}\ncollection`)).slice(0, 32)}`;
  const result = {
    collection_id: collectionId,
    institute_id: institute.id,
    title,
    scope_note: scopeNote,
    access_class: input.accessClass,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_collections(
        id,institute_id,title,scope_note,access_class,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(collectionId, institute.id, title, scopeNote, input.accessClass, contentHash),
    database.prepare(
      `INSERT INTO religious_institute_knowledge_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_COLLECTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createArchiveRecord(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive records are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Archive record authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.instituteId !== 'string' || !ID_PATTERN.test(input.instituteId)) invalid('Institute is invalid');
  if (typeof input?.collectionId !== 'string' || !ID_PATTERN.test(input.collectionId)) invalid('Collection is invalid');
  if (typeof input?.publicIdentifier !== 'string' || !SLUG_PATTERN.test(input.publicIdentifier)) invalid('Public identifier is invalid');
  if (!ACCESS_CLASSES.has(input.accessClass)) invalid('Access class is invalid');
  const collection = await database.prepare(
    `SELECT id,institute_id,status FROM archive_collections WHERE id=?`
  ).bind(input.collectionId).first();
  if (!collection || collection.status !== 'ACTIVE' || collection.institute_id !== input.instituteId) {
    throw new HttpError(404, 'Archive collection not found');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const provenanceSummary = textField(input.provenanceSummary, 'Provenance summary', {min: 1, max: 800});
  const status = input.accessClass === 'PUBLIC' ? 'APPROVED_PUBLIC' : 'RESTRICTED';
  if (input.accessClass === 'PUBLIC' && input.approved !== true) {
    invalid('Public archive records require archival approval');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-record.v1',
    institute_id: collection.institute_id,
    collection_id: collection.id,
    public_identifier: input.publicIdentifier,
    title,
    provenance_summary: provenanceSummary,
    access_class: input.accessClass,
    status,
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-record-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const recordId = `rik-rec-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rik-cmd-${(await sha256Hex(`${input.requestId}\nrecord`)).slice(0, 32)}`;
  const result = {
    record_id: recordId,
    institute_id: collection.institute_id,
    collection_id: collection.id,
    public_identifier: input.publicIdentifier,
    title,
    provenance_summary: provenanceSummary,
    access_class: input.accessClass,
    status,
    version: 1,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_records(
        id,institute_id,collection_id,public_identifier,title,provenance_summary,access_class,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,1,'CATHOLIC',?)`
    ).bind(
      recordId, collection.institute_id, collection.id, input.publicIdentifier,
      title, provenanceSummary, input.accessClass, status, contentHash
    ),
    database.prepare(
      `INSERT INTO religious_institute_knowledge_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_RECORD',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchInstituteKnowledge(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Institute knowledge search is temporarily unavailable');
  if (typeof input?.instituteId !== 'string' || !ID_PATTERN.test(input.instituteId)) invalid('Institute is invalid');
  const institute = await database.prepare(
    `SELECT id,status FROM religious_institutes WHERE id=?`
  ).bind(input.instituteId).first();
  if (!institute || institute.status !== 'ACTIVE') throw new HttpError(404, 'Religious institute not found');
  const q = typeof input.q === 'string' ? textField(input.q, 'Query', {min: 1, max: 80}) : '';
  const authorized = input.authorized === true;
  const rows = await database.prepare(
    `SELECT id,public_identifier,title,access_class,status,provenance_summary
     FROM archive_records
     WHERE institute_id=?
       AND (
         (access_class='PUBLIC' AND status='APPROVED_PUBLIC')
         OR (?=1 AND access_class IN ('MEMBER','RESTRICTED'))
       )
       AND (?='' OR title LIKE '%' || ? || '%' OR public_identifier LIKE '%' || ? || '%')
     ORDER BY title ASC
     LIMIT 50`
  ).bind(institute.id, authorized ? 1 : 0, q, q, q).all();
  return {
    institute_id: institute.id,
    items: (rows.results || []).map((row) => ({
      record_id: row.id,
      public_identifier: row.public_identifier,
      title: row.title,
      access_class: row.access_class,
      status: row.status,
      provenance_summary: row.access_class === 'PUBLIC' || authorized ? row.provenance_summary : null
    }))
  };
}

export async function getArchiveRecord(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Archive records are temporarily unavailable');
  if (typeof input?.instituteId !== 'string' || !ID_PATTERN.test(input.instituteId)) invalid('Institute is invalid');
  if (typeof input?.recordId !== 'string' || !ID_PATTERN.test(input.recordId)) invalid('Record is invalid');
  const record = await database.prepare(
    `SELECT id,institute_id,collection_id,public_identifier,title,provenance_summary,access_class,status,version
     FROM archive_records WHERE id=? AND institute_id=?`
  ).bind(input.recordId, input.instituteId).first();
  const authorized = input.authorized === true;
  if (!record) throw new HttpError(404, 'Archive record not found');
  if (record.access_class !== 'PUBLIC' || record.status !== 'APPROVED_PUBLIC') {
    if (!authorized) throw new HttpError(404, 'Archive record not found');
  }
  return {
    record_id: record.id,
    institute_id: record.institute_id,
    collection_id: record.collection_id,
    public_identifier: record.public_identifier,
    title: record.title,
    provenance_summary: record.provenance_summary,
    access_class: record.access_class,
    status: record.status,
    version: record.version,
    faith_scope: 'CATHOLIC'
  };
}

export async function submitKnowledgeContribution(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Knowledge contributions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.instituteId !== 'string' || !ID_PATTERN.test(input.instituteId)) invalid('Institute is invalid');
  const contributor = subject(input.contributorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== contributor) {
    throw new HttpError(403, 'Knowledge contribution authorization required');
  }
  if (input.selfPublish === true) invalid('Contributions cannot self-publish; archival appraisal is required');
  const institute = await database.prepare(
    `SELECT id,status FROM religious_institutes WHERE id=?`
  ).bind(input.instituteId).first();
  if (!institute || institute.status !== 'ACTIVE') throw new HttpError(404, 'Religious institute not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 800});
  const consentVersion = textField(input.consentVersion, 'Consent version', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.knowledge-contribution.v1',
    institute_id: institute.id,
    contributor_subject: contributor,
    title,
    summary,
    consent_version: consentVersion,
    status: 'QUARANTINED',
    self_published: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.knowledge-contribution-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const contributionId = `rik-dep-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rik-cmd-${(await sha256Hex(`${input.requestId}\ncontribution`)).slice(0, 32)}`;
  const result = {
    contribution_id: contributionId,
    institute_id: institute.id,
    contributor_subject: contributor,
    title,
    summary,
    consent_version: consentVersion,
    status: 'QUARANTINED',
    self_published: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO knowledge_contributions(
        id,institute_id,contributor_subject,title,summary,consent_version,status,self_published,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'QUARANTINED',0,'CATHOLIC',?)`
    ).bind(contributionId, institute.id, contributor, title, summary, consentVersion, contentHash),
    database.prepare(
      `INSERT INTO religious_institute_knowledge_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_CONTRIBUTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordPreservationEvent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Preservation events are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Preservation recording requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.contributionId !== 'string' || !ID_PATTERN.test(input.contributionId)) invalid('Contribution is invalid');
  if (!['INGEST', 'FIXITY_CHECK', 'RESTORE_PROOF'].includes(input.eventType)) invalid('Event type is invalid');
  if (typeof input?.beforeChecksum !== 'string' || !HEX64.test(input.beforeChecksum)) invalid('Before checksum is invalid');
  if (typeof input?.afterChecksum !== 'string' || !HEX64.test(input.afterChecksum)) invalid('After checksum is invalid');
  const contribution = await database.prepare(
    `SELECT id,status FROM knowledge_contributions WHERE id=?`
  ).bind(input.contributionId).first();
  if (!contribution) throw new HttpError(404, 'Knowledge contribution not found');
  const resultLabel = input.beforeChecksum === input.afterChecksum ? 'PASSED' : 'FAILED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.preservation-event.v1',
    contribution_id: contribution.id,
    event_type: input.eventType,
    before_checksum: input.beforeChecksum,
    after_checksum: input.afterChecksum,
    result: resultLabel,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.preservation-event-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const eventId = `rik-pre-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rik-cmd-${(await sha256Hex(`${input.requestId}\npreservation`)).slice(0, 32)}`;
  const nextStatus = resultLabel === 'PASSED' ? 'PRESERVED' : contribution.status;
  const result = {
    event_id: eventId,
    contribution_id: contribution.id,
    event_type: input.eventType,
    before_checksum: input.beforeChecksum,
    after_checksum: input.afterChecksum,
    result: resultLabel,
    contribution_status: nextStatus,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO preservation_events(
        id,contribution_id,event_type,before_checksum,after_checksum,result,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(
      eventId, contribution.id, input.eventType, input.beforeChecksum, input.afterChecksum, resultLabel, contentHash
    ),
    database.prepare(
      `UPDATE knowledge_contributions SET status=? WHERE id=?`
    ).bind(nextStatus, contribution.id),
    database.prepare(
      `INSERT INTO religious_institute_knowledge_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_PRESERVATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
