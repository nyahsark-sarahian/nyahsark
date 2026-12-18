import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const LIVING = new Set(['LIVING', 'DECEASED', 'UNKNOWN']);
const PRIVACY = new Set(['FAMILY_ONLY', 'STEWARDS_ONLY']);
const RELATIONSHIPS = new Set(['PARENT_OF', 'CHILD_OF', 'SPOUSE_OF', 'SIBLING_OF', 'OTHER']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

async function requireActiveMember(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

export async function createFamilyPerson(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family people are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Family people authorization required');
  }
  await requireActiveMember(database, input.familyId, actorSubject);
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  if (!LIVING.has(input.livingStatus || 'UNKNOWN')) invalid('Living status is invalid');
  if (!PRIVACY.has(input.privacyLevel || 'FAMILY_ONLY')) invalid('Privacy level is invalid');
  const livingStatus = input.livingStatus || 'UNKNOWN';
  const privacyLevel = input.privacyLevel || 'FAMILY_ONLY';
  let linkedAccount = null;
  if (input.linkedAccountSubject != null && input.linkedAccountSubject !== '') {
    linkedAccount = subject(input.linkedAccountSubject);
  }
  let notes = null;
  if (input.notes != null && input.notes !== '') notes = textField(input.notes, 'Notes', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-person.v1',
    family_id: input.familyId,
    display_name: displayName,
    living_status: livingStatus,
    privacy_level: privacyLevel,
    linked_account_subject: linkedAccount,
    notes,
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-person-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_people_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family person retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const personId = `family-person-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-pcmd-${(await sha256Hex(`${input.requestId}\nperson`)).slice(0, 32)}`;
  const result = {
    person_id: personId,
    family_id: input.familyId,
    display_name: displayName,
    living_status: livingStatus,
    privacy_level: privacyLevel,
    linked_account_subject: linkedAccount,
    notes,
    content_version: 1,
    content_hash: contentHash,
    faith_inferred: false
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_people(
        id,family_id,display_name,living_status,privacy_level,linked_account_subject,notes,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,?)`
    ).bind(personId, input.familyId, displayName, livingStatus, privacyLevel, linkedAccount, notes, contentHash),
    database.prepare(
      `INSERT INTO family_people_commands(id,family_id,person_id,relationship_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,NULL,?,?,'CREATE_PERSON',?)`
    ).bind(commandId, input.familyId, personId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createFamilyRelationship(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family relationships are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.personAId !== 'string' || !ID_PATTERN.test(input.personAId)) invalid('Person A is invalid');
  if (typeof input?.personBId !== 'string' || !ID_PATTERN.test(input.personBId)) invalid('Person B is invalid');
  if (input.personAId === input.personBId) invalid('Relationship people must differ');
  if (!RELATIONSHIPS.has(input.relationshipType)) invalid('Relationship type is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Family relationship authorization required');
  }
  await requireActiveMember(database, input.familyId, actorSubject);
  const personA = await database.prepare(
    'SELECT id,family_id FROM family_people WHERE id=?'
  ).bind(input.personAId).first();
  const personB = await database.prepare(
    'SELECT id,family_id FROM family_people WHERE id=?'
  ).bind(input.personBId).first();
  if (!personA || !personB || personA.family_id !== input.familyId || personB.family_id !== input.familyId) {
    throw new HttpError(404, 'Family person not found in this space');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-relationship.v1',
    family_id: input.familyId,
    person_a_id: input.personAId,
    person_b_id: input.personBId,
    relationship_type: input.relationshipType,
    status: 'PROPOSED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-relationship-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_people_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family relationship retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const relationshipId = `family-rel-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-pcmd-${(await sha256Hex(`${input.requestId}\nrel`)).slice(0, 32)}`;
  const result = {
    relationship_id: relationshipId,
    family_id: input.familyId,
    person_a_id: input.personAId,
    person_b_id: input.personBId,
    relationship_type: input.relationshipType,
    status: 'PROPOSED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_relationship_versions(
        id,family_id,person_a_id,person_b_id,relationship_type,status,content_hash
      ) VALUES(?,?,?,?,?,'PROPOSED',?)`
    ).bind(relationshipId, input.familyId, input.personAId, input.personBId, input.relationshipType, contentHash),
    database.prepare(
      `INSERT INTO family_people_commands(id,family_id,person_id,relationship_id,request_id,request_hash,action,result_json)
       VALUES(?,?,NULL,?,?,?,'CREATE_RELATIONSHIP',?)`
    ).bind(commandId, input.familyId, relationshipId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getFamilyTree(database, familyId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family tree is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family not found');
  if (actor.subject !== actor.ownerSubject) {
    await requireActiveMember(database, familyId, actor.subject);
  }
  const people = await database.prepare(
    `SELECT id,family_id,display_name,living_status,privacy_level,linked_account_subject,notes,content_version
     FROM family_people WHERE family_id=? ORDER BY display_name LIMIT 200`
  ).bind(familyId).all();
  const relationships = await database.prepare(
    `SELECT id,family_id,person_a_id,person_b_id,relationship_type,status
     FROM family_relationship_versions
     WHERE family_id=? AND status IN ('PROPOSED','ACCEPTED')
     ORDER BY created_at LIMIT 400`
  ).bind(familyId).all();
  return {
    family_id: familyId,
    people: (people.results || []).map((row) => ({
      person_id: row.id,
      display_name: row.display_name,
      living_status: row.living_status,
      privacy_level: row.privacy_level,
      linked_account_subject: row.linked_account_subject || null,
      notes: row.notes || null,
      content_version: Number(row.content_version),
      faith_inferred: false
    })),
    relationships: (relationships.results || []).map((row) => ({
      relationship_id: row.id,
      person_a_id: row.person_a_id,
      person_b_id: row.person_b_id,
      relationship_type: row.relationship_type,
      status: row.status
    })),
    faith_inferred: false
  };
}

export async function listFamilyPeople(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family people are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const accountSubject = subject(actor.subject);
  const rows = await database.prepare(
    `SELECT p.id,p.family_id,p.display_name,p.living_status,p.privacy_level,p.linked_account_subject,p.notes
     FROM family_people p
     JOIN family_memberships m ON m.family_id=p.family_id
     WHERE m.account_subject=? AND m.status='ACTIVE'
     ORDER BY p.created_at DESC,p.id ASC
     LIMIT 50`
  ).bind(accountSubject).all();
  return {
    faith_inferred: false,
    photo_attached: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      person_id: row.id,
      family_id: row.family_id,
      display_name: row.display_name,
      living_status: row.living_status,
      privacy_level: row.privacy_level,
      linked_account_subject: row.linked_account_subject,
      notes: row.notes,
      faith_inferred: false,
      photo_attached: false
    }))
  };
}

export async function listFamilyRelationships(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family relationships are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const accountSubject = subject(actor.subject);
  const rows = await database.prepare(
    `SELECT r.id,r.family_id,r.person_a_id,r.person_b_id,r.relationship_type,r.status
     FROM family_relationship_versions r
     JOIN family_memberships m ON m.family_id=r.family_id
     WHERE m.account_subject=? AND m.status='ACTIVE'
     ORDER BY r.created_at DESC,r.id ASC
     LIMIT 50`
  ).bind(accountSubject).all();
  return {
    faith_inferred: false,
    photo_attached: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      relationship_id: row.id,
      family_id: row.family_id,
      person_a_id: row.person_a_id,
      person_b_id: row.person_b_id,
      relationship_type: row.relationship_type,
      status: row.status,
      faith_inferred: false,
      photo_attached: false
    }))
  };
}
