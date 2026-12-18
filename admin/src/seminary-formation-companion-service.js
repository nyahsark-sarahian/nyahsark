import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const FORBIDDEN = /\b(confession|spiritual direction|internal forum|vocation score)\b/i;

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
  if (FORBIDDEN.test(text)) invalid('Confession, spiritual-direction, and vocation-score content is not collected');
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM seminary_formation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Seminary formation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishSeminaryProgram(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Seminary programs are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Seminary program authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.vocationScore != null) invalid('Hidden vocation scores are not allowed');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const curriculumSummary = textField(input.curriculumSummary, 'Curriculum summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-program.v1',
    public_slug: input.publicSlug,
    title,
    curriculum_summary: curriculumSummary,
    status: 'ACTIVE',
    vocation_score: null,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-program-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const programId = `sfc-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nprogram`)).slice(0, 32)}`;
  const result = {
    program_id: programId,
    public_slug: input.publicSlug,
    title,
    curriculum_summary: curriculumSummary,
    status: 'ACTIVE',
    vocation_score: null,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_formation_programs(
        id,public_slug,title,curriculum_summary,status,vocation_score,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE',NULL,'CATHOLIC',?)`
    ).bind(programId, input.publicSlug, title, curriculumSummary, contentHash),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PROGRAM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function enrollSeminaryLearner(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Seminary enrollments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Seminary enrollment requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
  const program = await database.prepare(
    `SELECT id,status FROM seminary_formation_programs WHERE id=?`
  ).bind(input.programId).first();
  if (!program || program.status !== 'ACTIVE') throw new HttpError(404, 'Seminary program not found');
  const learner = subject(input.learnerSubject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-enrollment.v1',
    program_id: program.id,
    learner_subject: learner,
    status: 'ACTIVE',
    vocation_score: null,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-enrollment-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const enrollmentId = `sfc-enr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nenroll`)).slice(0, 32)}`;
  const result = {
    enrollment_id: enrollmentId,
    program_id: program.id,
    learner_subject: learner,
    status: 'ACTIVE',
    vocation_score: null,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_enrollments(
        id,program_id,learner_subject,status,vocation_score,faith_scope,content_hash
      ) VALUES(?,?,?,'ACTIVE',NULL,'CATHOLIC',?)`
    ).bind(enrollmentId, program.id, learner, contentHash),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ENROLL_LEARNER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishSeminaryStudyModule(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Seminary study modules are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Study module authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
  const program = await database.prepare(
    `SELECT id,status FROM seminary_formation_programs WHERE id=?`
  ).bind(input.programId).first();
  if (!program || program.status !== 'ACTIVE') throw new HttpError(404, 'Seminary program not found');
  const moduleOrder = Number(input.moduleOrder);
  if (!Number.isInteger(moduleOrder) || moduleOrder < 1 || moduleOrder > 1000) invalid('Module order is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const readingsSummary = textField(input.readingsSummary, 'Readings summary', {min: 1, max: 800});
  const dueAt = input.dueAt == null ? null : Number(input.dueAt);
  if (dueAt != null && (!Number.isInteger(dueAt) || dueAt <= 0)) invalid('Due date is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-study-module.v1',
    program_id: program.id,
    module_order: moduleOrder,
    title,
    readings_summary: readingsSummary,
    due_at: dueAt,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-study-module-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const moduleId = `sfc-mod-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nmodule`)).slice(0, 32)}`;
  const result = {
    module_id: moduleId,
    program_id: program.id,
    module_order: moduleOrder,
    title,
    readings_summary: readingsSummary,
    due_at: dueAt,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_study_modules(
        id,program_id,module_order,title,readings_summary,due_at,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(moduleId, program.id, moduleOrder, title, readingsSummary, dueAt, contentHash),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_MODULE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assignSeminaryFormationWork(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation assignments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Formation assignment requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.enrollmentId !== 'string' || !ID_PATTERN.test(input.enrollmentId)) invalid('Enrollment is invalid');
  const enrollment = await database.prepare(
    `SELECT id,status FROM seminary_enrollments WHERE id=?`
  ).bind(input.enrollmentId).first();
  if (!enrollment || enrollment.status !== 'ACTIVE') throw new HttpError(404, 'Seminary enrollment not found');
  const formator = subject(input.formatorSubject);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const instructionsSummary = textField(input.instructionsSummary, 'Instructions summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-formation-assignment.v1',
    enrollment_id: enrollment.id,
    formator_subject: formator,
    title,
    instructions_summary: instructionsSummary,
    status: 'ASSIGNED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-formation-assignment-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const assignmentId = `sfc-asg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignmentId,
    enrollment_id: enrollment.id,
    formator_subject: formator,
    title,
    instructions_summary: instructionsSummary,
    status: 'ASSIGNED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_formation_assignments(
        id,enrollment_id,formator_subject,title,instructions_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'ASSIGNED','CATHOLIC',?)`
    ).bind(assignmentId, enrollment.id, formator, title, instructionsSummary, contentHash),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSIGN_FORMATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitSeminaryAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation submissions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  const assignment = await database.prepare(
    `SELECT a.id,a.status,e.learner_subject
     FROM seminary_formation_assignments a
     JOIN seminary_enrollments e ON e.id=a.enrollment_id
     WHERE a.id=?`
  ).bind(input.assignmentId).first();
  if (!assignment || !['ASSIGNED', 'ACKNOWLEDGED', 'RETURNED', 'CORRECTED'].includes(assignment.status)) {
    throw new HttpError(404, 'Formation assignment not found');
  }
  const learner = subject(input.learnerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== learner) {
    throw new HttpError(403, 'Assignment submission authorization required');
  }
  if (learner !== assignment.learner_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Only the assigned learner may submit this formation work');
  }
  const evidenceSummary = textField(input.evidenceSummary, 'Evidence summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-assignment-submission.v1',
    assignment_id: assignment.id,
    learner_subject: learner,
    evidence_summary: evidenceSummary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-assignment-submission-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const submissionId = `sfc-sub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    submission_id: submissionId,
    assignment_id: assignment.id,
    learner_subject: learner,
    evidence_summary: evidenceSummary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_assignment_submissions(
        id,assignment_id,learner_subject,evidence_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(submissionId, assignment.id, learner, evidenceSummary, contentHash),
    database.prepare(
      `UPDATE seminary_formation_assignments SET status='SUBMITTED' WHERE id=?`
    ).bind(assignment.id),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_ASSIGNMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordSeminaryFormationReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation reviews are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Formation review requires human formator authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (input.aiCompleted === true) invalid('AI cannot complete formation evaluation');
  const assignment = await database.prepare(
    `SELECT id,status,formator_subject FROM seminary_formation_assignments WHERE id=?`
  ).bind(input.assignmentId).first();
  if (!assignment || assignment.status !== 'SUBMITTED') throw new HttpError(404, 'Formation assignment not found');
  const reviewer = subject(input.reviewerSubject || actor.subject);
  if (reviewer !== assignment.formator_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Only the assigned formator may record this review');
  }
  const feedbackSummary = textField(input.feedbackSummary, 'Feedback summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-formation-review.v1',
    assignment_id: assignment.id,
    reviewer_subject: reviewer,
    feedback_summary: feedbackSummary,
    ai_completed: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-formation-review-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `sfc-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    assignment_id: assignment.id,
    reviewer_subject: reviewer,
    feedback_summary: feedbackSummary,
    ai_completed: false,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_formation_reviews(
        id,assignment_id,reviewer_subject,feedback_summary,ai_completed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,0,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, assignment.id, reviewer, feedbackSummary, contentHash),
    database.prepare(
      `UPDATE seminary_formation_assignments SET status='REVIEWED' WHERE id=?`
    ).bind(assignment.id),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishSeminaryResearchResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Research resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Research resource authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['ACTIVE', 'EXPIRED', 'RESTRICTED'].includes(input.licenseStatus)) invalid('License status is invalid');
  if (!['PUBLIC', 'AUTHORIZED', 'RESTRICTED'].includes(input.accessClass)) invalid('Access class is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const citation = textField(input.citation, 'Citation', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-research-resource.v1',
    public_slug: input.publicSlug,
    title,
    citation,
    license_status: input.licenseStatus,
    access_class: input.accessClass,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.seminary-research-resource-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `sfc-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sfc-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    citation,
    license_status: input.licenseStatus,
    access_class: input.accessClass,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO seminary_research_resources(
        id,public_slug,title,citation,license_status,access_class,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, citation, input.licenseStatus, input.accessClass, contentHash),
    database.prepare(
      `INSERT INTO seminary_formation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchSeminaryResearch(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Research search is temporarily unavailable');
  const q = typeof input.q === 'string' && input.q.trim() ? textField(input.q, 'Query', {min: 1, max: 80}) : '';
  const authorized = input.authorized === true;
  const rows = await database.prepare(
    `SELECT id,public_slug,title,citation,license_status,access_class
     FROM seminary_research_resources
     WHERE status='PUBLISHED'
       AND license_status='ACTIVE'
       AND (
         access_class='PUBLIC'
         OR (?=1 AND access_class='AUTHORIZED')
       )
       AND (?='' OR title LIKE '%' || ? || '%' OR citation LIKE '%' || ? || '%')
     ORDER BY title ASC
     LIMIT 50`
  ).bind(authorized ? 1 : 0, q, q, q).all();
  return {
    items: (rows.results || []).map((row) => ({
      resource_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      citation: row.citation,
      license_status: row.license_status,
      access_class: row.access_class
    }))
  };
}

export async function listSeminaryFormationReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Formation reviews are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,assignment_id,reviewer_subject,feedback_summary,status
     FROM seminary_formation_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      review_id: row.id,
      assignment_id: row.assignment_id,
      reviewer_subject: row.reviewer_subject,
      feedback_summary: row.feedback_summary,
      status: row.status
    }))
  };
}

export async function listSeminaryAssignmentSubmissions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Formation submissions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,assignment_id,learner_subject,evidence_summary,status
     FROM seminary_assignment_submissions
     WHERE learner_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      submission_id: row.id,
      assignment_id: row.assignment_id,
      learner_subject: row.learner_subject,
      evidence_summary: row.evidence_summary,
      status: row.status
    }))
  };
}
