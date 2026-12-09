import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const SECRET = /\b(api[_-]?key|password|ssn|production secret|live credential)\b/i;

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
    'SELECT request_hash,result_json FROM ai_literacy_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'AI literacy retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishAiLiteracyCourse(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'AI literacy courses are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'AI literacy course authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const objectivesSummary = textField(input.objectivesSummary, 'Objectives summary', {min: 1, max: 800});
  const sourcesSummary = textField(input.sourcesSummary, 'Sources summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-course.v1',
    public_slug: input.publicSlug,
    title,
    objectives_summary: objectivesSummary,
    sources_summary: sourcesSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-course-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const courseId = `ail-crs-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ail-cmd-${(await sha256Hex(`${input.requestId}\ncourse`)).slice(0, 32)}`;
  const result = {
    course_id: courseId,
    public_slug: input.publicSlug,
    title,
    objectives_summary: objectivesSummary,
    sources_summary: sourcesSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ai_literacy_courses(
        id,public_slug,title,objectives_summary,sources_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(courseId, input.publicSlug, title, objectivesSummary, sourcesSummary, contentHash),
    database.prepare(
      `INSERT INTO ai_literacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_COURSE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishAiLiteracyLesson(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'AI literacy lessons are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'AI literacy lesson authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.courseId !== 'string' || !ID_PATTERN.test(input.courseId)) invalid('Course is invalid');
  const course = await database.prepare(
    `SELECT id,status FROM ai_literacy_courses WHERE id=?`
  ).bind(input.courseId).first();
  if (!course || course.status !== 'PUBLISHED') throw new HttpError(404, 'AI literacy course not found');
  const lessonOrder = Number(input.lessonOrder);
  if (!Number.isInteger(lessonOrder) || lessonOrder < 1 || lessonOrder > 1000) invalid('Lesson order is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentSummary = textField(input.contentSummary, 'Content summary', {min: 1, max: 800});
  const ethicalLimitsSummary = textField(input.ethicalLimitsSummary, 'Ethical limits summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-lesson.v1',
    course_id: course.id,
    lesson_order: lessonOrder,
    title,
    content_summary: contentSummary,
    ethical_limits_summary: ethicalLimitsSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-lesson-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const lessonId = `ail-lsn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ail-cmd-${(await sha256Hex(`${input.requestId}\nlesson`)).slice(0, 32)}`;
  const result = {
    lesson_id: lessonId,
    course_id: course.id,
    lesson_order: lessonOrder,
    title,
    content_summary: contentSummary,
    ethical_limits_summary: ethicalLimitsSummary,
    status: 'PUBLISHED',
    conformity_score: null,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ai_literacy_lessons(
        id,course_id,lesson_order,title,content_summary,ethical_limits_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(lessonId, course.id, lessonOrder, title, contentSummary, ethicalLimitsSummary, contentHash),
    database.prepare(
      `INSERT INTO ai_literacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_LESSON',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishAiLiteracyExercise(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'AI literacy exercises are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'AI literacy exercise authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.lessonId !== 'string' || !ID_PATTERN.test(input.lessonId)) invalid('Lesson is invalid');
  const lesson = await database.prepare(
    `SELECT id,status FROM ai_literacy_lessons WHERE id=?`
  ).bind(input.lessonId).first();
  if (!lesson || lesson.status !== 'PUBLISHED') throw new HttpError(404, 'AI literacy lesson not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const scenarioSummary = textField(input.scenarioSummary, 'Scenario summary', {min: 1, max: 800});
  if (SECRET.test(scenarioSummary)) invalid('Exercises may use synthetic data only; production secrets are rejected');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-exercise.v1',
    lesson_id: lesson.id,
    title,
    scenario_summary: scenarioSummary,
    synthetic_only: 1,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-exercise-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const exerciseId = `ail-ex-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ail-cmd-${(await sha256Hex(`${input.requestId}\nexercise`)).slice(0, 32)}`;
  const result = {
    exercise_id: exerciseId,
    lesson_id: lesson.id,
    title,
    scenario_summary: scenarioSummary,
    synthetic_only: true,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ai_literacy_exercises(
        id,lesson_id,title,scenario_summary,synthetic_only,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,'PUBLISHED','CATHOLIC',?)`
    ).bind(exerciseId, lesson.id, title, scenarioSummary, contentHash),
    database.prepare(
      `INSERT INTO ai_literacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_EXERCISE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitAiLiteracyAttempt(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'AI literacy attempts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.exerciseId !== 'string' || !ID_PATTERN.test(input.exerciseId)) invalid('Exercise is invalid');
  const learner = subject(input.learnerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== learner) {
    throw new HttpError(403, 'AI literacy attempt authorization required');
  }
  const exercise = await database.prepare(
    `SELECT id,status,synthetic_only FROM ai_literacy_exercises WHERE id=?`
  ).bind(input.exerciseId).first();
  if (!exercise || exercise.status !== 'PUBLISHED') throw new HttpError(404, 'AI literacy exercise not found');
  const critiqueSummary = textField(input.critiqueSummary, 'Critique summary', {min: 1, max: 800});
  if (SECRET.test(critiqueSummary)) invalid('Attempts may not include production secrets or protected credentials');
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const recognizedFabricatedCitation = input.recognizedFabricatedCitation === true;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-attempt.v1',
    exercise_id: exercise.id,
    learner_subject: learner,
    critique_summary: critiqueSummary,
    uncertainty_note: uncertaintyNote,
    recognized_fabricated_citation: recognizedFabricatedCitation ? 1 : 0,
    conformity_score: null,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ai-literacy-attempt-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const attemptId = `ail-att-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ail-cmd-${(await sha256Hex(`${input.requestId}\nattempt`)).slice(0, 32)}`;
  const result = {
    attempt_id: attemptId,
    exercise_id: exercise.id,
    learner_subject: learner,
    critique_summary: critiqueSummary,
    uncertainty_note: uncertaintyNote,
    recognized_fabricated_citation: recognizedFabricatedCitation,
    conformity_score: null,
    private: true,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ai_literacy_attempts(
        id,exercise_id,learner_subject,critique_summary,uncertainty_note,recognized_fabricated_citation,
        conformity_score,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,NULL,'SUBMITTED','CATHOLIC',?)`
    ).bind(
      attemptId, exercise.id, learner, critiqueSummary, uncertaintyNote,
      recognizedFabricatedCitation ? 1 : 0, contentHash
    ),
    database.prepare(
      `INSERT INTO ai_literacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_ATTEMPT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
