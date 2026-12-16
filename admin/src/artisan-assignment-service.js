import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const LEVELS = new Set(['UNKNOWN', 'SUPPORT', 'GUIDED', 'INDEPENDENT']);
const LEVEL_RANK = {UNKNOWN: 0, SUPPORT: 1, GUIDED: 2, INDEPENDENT: 3};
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

async function replayOrConflict(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan assignment retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createArtisanAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan assignment is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  const title = textField(input.title, 'Assignment title', {min: 1, max: 160});
  const summary = input.summary == null || input.summary === '' ? '' : textField(input.summary, 'Assignment summary', {min: 1, max: 4000});
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment.v1',
    participant_id: input.participantId,
    title,
    summary,
    status: 'OFFERED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await replayOrConflict(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `artisan-asg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-acmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    assignment_id: id,
    participant_id: input.participantId,
    title,
    summary,
    status: 'OFFERED',
    support_needed: false,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_assignments(
        id,participant_id,title,summary,status,support_needed,content_version,content_hash
      ) VALUES(?,?,?,?, 'OFFERED',0,1,?)`
    ).bind(id, input.participantId, title, summary, contentHash),
    database.prepare(
      `INSERT INTO artisan_assignment_commands(id,assignment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function respondToArtisanAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan assignment is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (!['ACCEPT', 'DECLINE', 'REQUEST_HELP'].includes(input.action)) invalid('Assignment action is invalid');
  const assignment = await database.prepare(
    'SELECT id,participant_id,title,summary,status,support_needed,content_version,content_hash FROM artisan_assignments WHERE id=?'
  ).bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    const parsed = JSON.parse(prior.result_json);
    const requestHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.artisan-assignment-response.v1',
      request_id: input.requestId,
      assignment_id: input.assignmentId,
      action: input.action,
      content_hash: parsed.content_hash,
      actor: actor.subject
    }));
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Artisan assignment retry conflicts with the original request');
    }
    return {...parsed, idempotent: true};
  }
  if (assignment.status !== 'OFFERED' && input.action !== 'REQUEST_HELP') {
    throw new HttpError(409, 'Assignment is no longer offered', {code: 'ARTISAN_ASSIGNMENT_STATE'});
  }
  const nextStatus = input.action === 'ACCEPT' ? 'ACCEPTED' : input.action === 'DECLINE' ? 'DECLINED' : assignment.status;
  const supportNeeded = input.action === 'REQUEST_HELP' ? 1 : Number(assignment.support_needed);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment.v1',
    participant_id: assignment.participant_id,
    title: assignment.title,
    summary: assignment.summary,
    status: nextStatus,
    support_needed: Boolean(supportNeeded),
    prior_hash: assignment.content_hash
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-response.v1',
    request_id: input.requestId,
    assignment_id: input.assignmentId,
    action: input.action,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const commandId = `artisan-acmd-${(await sha256Hex(`${input.requestId}\n${input.action}`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignment.id,
    participant_id: assignment.participant_id,
    title: assignment.title,
    summary: assignment.summary,
    status: nextStatus,
    support_needed: Boolean(supportNeeded),
    content_version: Number(assignment.content_version) + 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_assignments
       SET status=?,support_needed=?,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(nextStatus, supportNeeded, contentHash, assignment.id),
    database.prepare(
      `INSERT INTO artisan_assignment_commands(id,assignment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,?)`
    ).bind(commandId, assignment.id, input.requestId, requestHash, input.action, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function level(value, label) {
  if (!LEVELS.has(value || 'UNKNOWN')) invalid(`${label} is invalid`);
  return value || 'UNKNOWN';
}

function meets(assessmentLevel, requirement) {
  return LEVEL_RANK[assessmentLevel] >= LEVEL_RANK[requirement];
}

export async function listArtisanAssignments(database, participantId) {
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const rows = await database.prepare(
    `SELECT a.id,a.participant_id,a.title,a.summary,a.status,a.support_needed,a.created_at,a.updated_at,
            l.assessment_id,l.motor_requirement,l.attention_requirement,l.communication_requirement,
            l.selection_rationale,l.auto_assigned
     FROM artisan_assignments a
     LEFT JOIN artisan_assignment_ability_links l ON l.assignment_id=a.id
     WHERE a.participant_id=?
     ORDER BY a.updated_at DESC,a.id ASC`
  ).bind(participantId).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      assignment_id: row.id,
      participant_id: row.participant_id,
      title: row.title,
      summary: row.summary,
      status: row.status,
      support_needed: Number(row.support_needed) === 1,
      assessment_id: row.assessment_id || null,
      motor_requirement: row.motor_requirement || null,
      attention_requirement: row.attention_requirement || null,
      communication_requirement: row.communication_requirement || null,
      selection_rationale: row.selection_rationale || '',
      auto_assigned: false,
      created_at: Number(row.created_at),
      updated_at: Number(row.updated_at)
    }))
  };
}

export async function linkArtisanAssignmentAbility(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan assignment is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (typeof input?.assessmentId !== 'string' || !ID_PATTERN.test(input.assessmentId)) invalid('Assessment is invalid');
  const motorRequirement = level(input.motorRequirement, 'Motor requirement');
  const attentionRequirement = level(input.attentionRequirement, 'Attention requirement');
  const communicationRequirement = level(input.communicationRequirement, 'Communication requirement');
  const rationale = input.selectionRationale == null || input.selectionRationale === ''
    ? ''
    : textField(input.selectionRationale, 'Selection rationale', {min: 1, max: 2000});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-ability.v1',
    assignment_id: input.assignmentId,
    assessment_id: input.assessmentId,
    motor_requirement: motorRequirement,
    attention_requirement: attentionRequirement,
    communication_requirement: communicationRequirement,
    selection_rationale: rationale,
    auto_assigned: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment-ability-link.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_ability_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Assignment ability retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const assignment = await database.prepare(
    'SELECT id,participant_id,status FROM artisan_assignments WHERE id=?'
  ).bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  const assessment = await database.prepare(
    `SELECT id,participant_id,status,motor_level,attention_level,communication_level
     FROM artisan_skill_assessments WHERE id=?`
  ).bind(input.assessmentId).first();
  if (!assessment) throw new HttpError(404, 'Assessment not found');
  if (assessment.participant_id !== assignment.participant_id) {
    throw new HttpError(409, 'Assessment does not belong to this participant');
  }
  if (!['SUBMITTED', 'REVIEWED'].includes(assessment.status)) {
    throw new HttpError(409, 'Only submitted or reviewed assessments can guide assignment selection');
  }
  if (
    !meets(assessment.motor_level, motorRequirement) ||
    !meets(assessment.attention_level, attentionRequirement) ||
    !meets(assessment.communication_level, communicationRequirement)
  ) {
    throw new HttpError(409, 'Assessment does not meet the selected ability requirements', {
      code: 'ARTISAN_ABILITY_MISMATCH'
    });
  }
  const commandId = `artisan-aabl-${(await sha256Hex(`${input.requestId}\nlink`)).slice(0, 32)}`;
  const result = {
    assignment_id: input.assignmentId,
    participant_id: assignment.participant_id,
    assessment_id: input.assessmentId,
    motor_requirement: motorRequirement,
    attention_requirement: attentionRequirement,
    communication_requirement: communicationRequirement,
    selection_rationale: rationale,
    auto_assigned: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_assignment_ability_links(
          assignment_id,assessment_id,motor_requirement,attention_requirement,communication_requirement,
          selection_rationale,auto_assigned,content_hash
        ) VALUES(?,?,?,?,?,?,0,?)`
      ).bind(
        input.assignmentId, input.assessmentId, motorRequirement, attentionRequirement,
        communicationRequirement, rationale, contentHash
      ),
      database.prepare(
        `INSERT INTO artisan_assignment_ability_commands(id,assignment_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?, 'LINK_ABILITY',?)`
      ).bind(commandId, input.assignmentId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Assignment already has an ability link');
    throw error;
  }
  return {...result, idempotent: false};
}
