import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_skills_program_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan skills-program retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishArtisanSkillsProgram(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Skills programs are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 800});
  const accessibilityNotes = textField(input.accessibilityNotes, 'Accessibility notes', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-program.v1',
    title, summary, accessibility_notes: accessibilityNotes,
    status: 'PUBLISHED', faith_scope: 'CATHOLIC', punitive_grading: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-program-publish.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const programId = `artisan-skp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-spc-${(await sha256Hex(`${input.requestId}\nprogram`)).slice(0, 32)}`;
  const result = {
    program_id: programId, title, summary, accessibility_notes: accessibilityNotes,
    status: 'PUBLISHED', punitive_grading: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_skills_programs(
        id,title,summary,accessibility_notes,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(programId, title, summary, accessibilityNotes, contentHash),
    database.prepare(
      `INSERT INTO artisan_skills_program_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PROGRAM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addArtisanSkillsModule(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Skills modules are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
  const stepOrder = Number(input.stepOrder);
  if (!Number.isInteger(stepOrder) || stepOrder < 1 || stepOrder > 100) invalid('Step order is invalid');
  const program = await database.prepare(
    'SELECT id,status FROM artisan_skills_programs WHERE id=?'
  ).bind(input.programId).first();
  if (!program || program.status !== 'PUBLISHED') throw new HttpError(404, 'Published skills program not found');
  const title = textField(input.title, 'Module title', {min: 1, max: 160});
  const bodySummary = textField(input.bodySummary, 'Module body', {min: 1, max: 800});
  const optionalMilestoneLabel = input.optionalMilestoneLabel == null
    ? null
    : textField(input.optionalMilestoneLabel, 'Milestone label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-module.v1',
    program_id: program.id, title, body_summary: bodySummary, step_order: stepOrder,
    optional_milestone_label: optionalMilestoneLabel, status: 'PUBLISHED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-module-add.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const moduleId = `artisan-skm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-spc-${(await sha256Hex(`${input.requestId}\nmodule`)).slice(0, 32)}`;
  const result = {
    module_id: moduleId, program_id: program.id, title, body_summary: bodySummary,
    step_order: stepOrder, optional_milestone_label: optionalMilestoneLabel,
    status: 'PUBLISHED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_skills_modules(
        id,program_id,title,body_summary,step_order,optional_milestone_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(moduleId, program.id, title, bodySummary, stepOrder, optionalMilestoneLabel, contentHash),
    database.prepare(
      `INSERT INTO artisan_skills_program_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_MODULE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function enrollArtisanSkillsParticipant(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Skills enrollment is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  const program = await database.prepare(
    'SELECT id,status FROM artisan_skills_programs WHERE id=?'
  ).bind(input.programId).first();
  if (!program || program.status !== 'PUBLISHED') throw new HttpError(404, 'Published skills program not found');
  const participant = await database.prepare(
    'SELECT id FROM artisan_participants WHERE id=?'
  ).bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-enrollment.v1',
    program_id: program.id, participant_id: participant.id, status: 'ENROLLED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-enrollment.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const enrollmentId = `artisan-ske-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-spc-${(await sha256Hex(`${input.requestId}\nenroll`)).slice(0, 32)}`;
  const result = {
    enrollment_id: enrollmentId, program_id: program.id, participant_id: participant.id,
    status: 'ENROLLED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_skills_enrollments(
        id,program_id,participant_id,status,faith_scope,content_hash
      ) VALUES(?,?,?,'ENROLLED','CATHOLIC',?)`
    ).bind(enrollmentId, program.id, participant.id, contentHash),
    database.prepare(
      `INSERT INTO artisan_skills_program_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ENROLL_PARTICIPANT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordArtisanSkillsModuleProgress(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Skills progress is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.enrollmentId !== 'string' || !ID_PATTERN.test(input.enrollmentId)) invalid('Enrollment is invalid');
  if (typeof input?.moduleId !== 'string' || !ID_PATTERN.test(input.moduleId)) invalid('Module is invalid');
  if (input.gradeScore != null) invalid('Punitive grading scores are not allowed');
  const status = input.status;
  if (status !== 'STARTED' && status !== 'COMPLETED' && status !== 'NEEDS_REVIEW') invalid('Progress status is invalid');
  const enrollment = await database.prepare(
    'SELECT id,program_id,status FROM artisan_skills_enrollments WHERE id=?'
  ).bind(input.enrollmentId).first();
  if (!enrollment || enrollment.status === 'WITHDRAWN') throw new HttpError(404, 'Enrollment not found');
  const moduleRow = await database.prepare(
    'SELECT id,program_id,status FROM artisan_skills_modules WHERE id=?'
  ).bind(input.moduleId).first();
  if (!moduleRow || moduleRow.status !== 'PUBLISHED' || moduleRow.program_id !== enrollment.program_id) {
    throw new HttpError(404, 'Published module not found for enrollment');
  }
  const reviewNote = input.reviewNote == null ? null : textField(input.reviewNote, 'Review note', {min: 1, max: 400});
  const reviewedByStaff = status === 'COMPLETED' || status === 'NEEDS_REVIEW' ? 1 : 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-module-progress.v1',
    enrollment_id: enrollment.id, module_id: moduleRow.id, status,
    reviewed_by_staff: reviewedByStaff, review_note: reviewNote,
    grade_score: null, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-skills-module-progress.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const progressId = `artisan-skg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-spc-${(await sha256Hex(`${input.requestId}\nprogress`)).slice(0, 32)}`;
  const result = {
    progress_id: progressId, enrollment_id: enrollment.id, module_id: moduleRow.id,
    status, reviewed_by_staff: reviewedByStaff === 1, punitive_grading: false,
    faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_skills_module_progress(
        id,enrollment_id,module_id,status,reviewed_by_staff,review_note,grade_score,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,NULL,'CATHOLIC',?)`
    ).bind(progressId, enrollment.id, moduleRow.id, status, reviewedByStaff, reviewNote, contentHash),
    database.prepare(
      `INSERT INTO artisan_skills_program_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_MODULE_PROGRESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
