import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const LEVELS = new Set(['UNKNOWN', 'SUPPORT', 'GUIDED', 'INDEPENDENT']);
const ACCOMMODATIONS = new Set([
  'large_controls',
  'simple_view',
  'high_contrast',
  'reduced_motion',
  'assisted_entry',
  'extra_time'
]);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 0, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function level(value, label) {
  if (!LEVELS.has(value || 'UNKNOWN')) invalid(`${label} is invalid`);
  return value || 'UNKNOWN';
}

function accommodations(value) {
  if (value == null) return [];
  if (!Array.isArray(value)) invalid('Accommodations are invalid');
  if (value.length > 12) invalid('Accommodations are invalid');
  const out = [];
  for (const item of value) {
    if (typeof item !== 'string' || !ACCOMMODATIONS.has(item) || out.includes(item)) invalid('Accommodations are invalid');
    out.push(item);
  }
  return out;
}

export async function createArtisanSkillAssessment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan skill assessments are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  const motorLevel = level(input.motorLevel, 'Motor level');
  const attentionLevel = level(input.attentionLevel, 'Attention level');
  const communicationLevel = level(input.communicationLevel, 'Communication level');
  const fineMotorNotes = input.fineMotorNotes == null || input.fineMotorNotes === ''
    ? ''
    : textField(input.fineMotorNotes, 'Fine motor notes', {min: 1, max: 2000});
  const accommodationList = accommodations(input.accommodations);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skill-assessment.v1',
    participant_id: input.participantId,
    status: 'DRAFT',
    motor_level: motorLevel,
    attention_level: attentionLevel,
    communication_level: communicationLevel,
    fine_motor_notes: fineMotorNotes,
    accommodations: accommodationList,
    assessor_subject: actor.subject
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skill-assessment-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_skill_assessment_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Skill assessment retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const id = `artisan-skill-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-skcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    assessment_id: id,
    participant_id: input.participantId,
    status: 'DRAFT',
    motor_level: motorLevel,
    attention_level: attentionLevel,
    communication_level: communicationLevel,
    fine_motor_notes: fineMotorNotes,
    accommodations: accommodationList,
    assessor_subject: actor.subject,
    content_version: 1,
    content_hash: contentHash,
    auto_assigned: false
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_skill_assessments(
        id,participant_id,status,motor_level,attention_level,communication_level,
        fine_motor_notes,accommodations_json,assessor_subject,content_version,content_hash
      ) VALUES(?,?,'DRAFT',?,?,?,?,?,?,1,?)`
    ).bind(
      id, input.participantId, motorLevel, attentionLevel, communicationLevel,
      fineMotorNotes, JSON.stringify(accommodationList), actor.subject, contentHash
    ),
    database.prepare(
      `INSERT INTO artisan_skill_assessment_commands(id,assessment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitArtisanSkillAssessment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan skill assessments are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assessmentId !== 'string' || !ID_PATTERN.test(input.assessmentId)) invalid('Assessment is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skill-assessment-submit.v1',
    request_id: input.requestId,
    assessment_id: input.assessmentId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_skill_assessment_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Skill assessment submit retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const assessment = await database.prepare(
    'SELECT id,participant_id,status,content_version,content_hash FROM artisan_skill_assessments WHERE id=?'
  ).bind(input.assessmentId).first();
  if (!assessment) throw new HttpError(404, 'Assessment not found');
  if (assessment.status !== 'DRAFT') throw new HttpError(409, 'Only draft assessments can be submitted');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skill-assessment-submit.v1',
    assessment_id: input.assessmentId,
    prior_content_hash: assessment.content_hash,
    status: 'SUBMITTED'
  }));
  const commandId = `artisan-skcmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    assessment_id: input.assessmentId,
    participant_id: assessment.participant_id,
    status: 'SUBMITTED',
    content_version: Number(assessment.content_version) + 1,
    content_hash: contentHash,
    auto_assigned: false
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_skill_assessments
       SET status='SUBMITTED',content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='DRAFT'`
    ).bind(contentHash, input.assessmentId),
    database.prepare(
      `INSERT INTO artisan_skill_assessment_commands(id,assessment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'SUBMIT',?)`
    ).bind(commandId, input.assessmentId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanSkillAssessments(database, participantId) {
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const rows = await database.prepare(
    `SELECT id,participant_id,status,motor_level,attention_level,communication_level,
            fine_motor_notes,accommodations_json,assessor_subject,content_version,created_at,updated_at
     FROM artisan_skill_assessments
     WHERE participant_id=?
     ORDER BY updated_at DESC,id ASC`
  ).bind(participantId).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      assessment_id: row.id,
      participant_id: row.participant_id,
      status: row.status,
      motor_level: row.motor_level,
      attention_level: row.attention_level,
      communication_level: row.communication_level,
      fine_motor_notes: row.fine_motor_notes,
      accommodations: JSON.parse(row.accommodations_json || '[]'),
      assessor_subject: row.assessor_subject,
      content_version: Number(row.content_version),
      created_at: Number(row.created_at),
      updated_at: Number(row.updated_at),
      auto_assigned: false
    }))
  };
}
