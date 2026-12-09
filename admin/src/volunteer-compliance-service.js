import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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
    'SELECT request_hash,result_json FROM volunteer_compliance_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Volunteer compliance retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerVolunteer(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Volunteer registration is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const applicant = subject(input.applicantSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== applicant) {
    throw new HttpError(403, 'Volunteer registration authorization required');
  }
  const parishLabel = textField(input.parishLabel, 'Parish label', {min: 1, max: 160});
  const roleInterest = textField(input.roleInterest, 'Role interest', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-application.v1',
    applicant_subject: applicant,
    parish_label: parishLabel,
    role_interest: roleInterest,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const applicationId = `vol-app-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vol-cmd-${(await sha256Hex(`${input.requestId}\nregister`)).slice(0, 32)}`;
  const result = {
    application_id: applicationId,
    applicant_subject: applicant,
    parish_label: parishLabel,
    role_interest: roleInterest,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO volunteer_applications(
        id,applicant_subject,parish_label,role_interest,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(applicationId, applicant, parishLabel, roleInterest, contentHash),
    database.prepare(
      `INSERT INTO volunteer_compliance_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishVolunteerTraining(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Volunteer training is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Volunteer training authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (input.required !== true && input.required !== false) invalid('Required flag is invalid');
  if (!Number.isSafeInteger(input?.renewEveryDays) || input.renewEveryDays < 30 || input.renewEveryDays > 1825) {
    invalid('Renewal interval is invalid');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-training.v1',
    public_slug: input.publicSlug,
    title,
    required: input.required ? 1 : 0,
    renew_every_days: input.renewEveryDays,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-training-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const moduleId = `vol-trn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vol-cmd-${(await sha256Hex(`${input.requestId}\ntraining`)).slice(0, 32)}`;
  const result = {
    training_module_id: moduleId,
    public_slug: input.publicSlug,
    title,
    required: !!input.required,
    renew_every_days: input.renewEveryDays,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO volunteer_training_modules(
        id,public_slug,title,required,renew_every_days,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(moduleId, input.publicSlug, title, input.required ? 1 : 0, input.renewEveryDays, contentHash),
    database.prepare(
      `INSERT INTO volunteer_compliance_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_TRAINING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function completeVolunteerTraining(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Volunteer training is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.trainingModuleId !== 'string' || !ID_PATTERN.test(input.trainingModuleId)) invalid('Training module is invalid');
  const applicant = subject(input.applicantSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== applicant) {
    throw new HttpError(403, 'Volunteer training authorization required');
  }
  const module = await database.prepare(
    `SELECT id,renew_every_days,status FROM volunteer_training_modules WHERE id=?`
  ).bind(input.trainingModuleId).first();
  if (!module || module.status !== 'PUBLISHED') throw new HttpError(404, 'Volunteer training module not found');
  const completedAt = Math.floor(Date.now() / 1000);
  const expiresAt = completedAt + (module.renew_every_days * 86400);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-training-completion.v1',
    applicant_subject: applicant,
    training_module_id: module.id,
    completed_at: completedAt,
    expires_at: expiresAt,
    status: 'COMPLETE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-training-complete.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const completionId = `vol-cmp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vol-cmd-${(await sha256Hex(`${input.requestId}\ncomplete`)).slice(0, 32)}`;
  const result = {
    completion_id: completionId,
    applicant_subject: applicant,
    training_module_id: module.id,
    completed_at: completedAt,
    expires_at: expiresAt,
    status: 'COMPLETE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO volunteer_training_completions(
        id,applicant_subject,training_module_id,completed_at,expires_at,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'COMPLETE','CATHOLIC',?)`
    ).bind(completionId, applicant, module.id, completedAt, expiresAt, contentHash),
    database.prepare(
      `INSERT INTO volunteer_compliance_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'COMPLETE_TRAINING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function queueVolunteerRenewalNotification(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Volunteer renewal notifications are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.trainingModuleId !== 'string' || !ID_PATTERN.test(input.trainingModuleId)) invalid('Training module is invalid');
  if (!['EMAIL', 'IN_APP'].includes(input.channel)) invalid('Channel is invalid');
  const applicant = subject(input.applicantSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== applicant) {
    throw new HttpError(403, 'Volunteer notification authorization required');
  }
  const module = await database.prepare(
    `SELECT id,status FROM volunteer_training_modules WHERE id=?`
  ).bind(input.trainingModuleId).first();
  if (!module || module.status !== 'PUBLISHED') throw new HttpError(404, 'Volunteer training module not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-renewal-notification.v1',
    applicant_subject: applicant,
    training_module_id: module.id,
    channel: input.channel,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.volunteer-renewal-queue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const notificationId = `vol-ntf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vol-cmd-${(await sha256Hex(`${input.requestId}\nrenewal`)).slice(0, 32)}`;
  const result = {
    notification_id: notificationId,
    applicant_subject: applicant,
    training_module_id: module.id,
    channel: input.channel,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC',
    email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO volunteer_renewal_notifications(
        id,applicant_subject,training_module_id,channel,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'QUEUED','CATHOLIC',?)`
    ).bind(notificationId, applicant, module.id, input.channel, contentHash),
    database.prepare(
      `INSERT INTO volunteer_compliance_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_RENEWAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
