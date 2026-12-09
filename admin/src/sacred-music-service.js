import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM sacred_music_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Sacred music retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function catalogSacredMusicWork(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacred music works are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Music cataloging requires librarian authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['LICENSED', 'PUBLIC_DOMAIN', 'RESTRICTED'].includes(input.rightsStatus)) invalid('Rights status is invalid');
  if (!['APPROVED', 'PENDING', 'NOT_REQUIRED'].includes(input.liturgicalApproval)) invalid('Liturgical approval is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const composerLabel = textField(input.composerLabel, 'Composer label', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-work.v1',
    public_slug: input.publicSlug,
    title,
    composer_label: composerLabel,
    edition_label: editionLabel,
    rights_status: input.rightsStatus,
    liturgical_approval: input.liturgicalApproval,
    status: 'CATALOGED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-work-catalog.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const workId = `mus-wrk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mus-cmd-${(await sha256Hex(`${input.requestId}\nwork`)).slice(0, 32)}`;
  const result = {
    work_id: workId,
    public_slug: input.publicSlug,
    title,
    composer_label: composerLabel,
    edition_label: editionLabel,
    rights_status: input.rightsStatus,
    liturgical_approval: input.liturgicalApproval,
    status: 'CATALOGED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacred_music_works(
        id,public_slug,title,composer_label,edition_label,rights_status,liturgical_approval,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'CATALOGED','CATHOLIC',?)`
    ).bind(workId, input.publicSlug, title, composerLabel, editionLabel, input.rightsStatus, input.liturgicalApproval, contentHash),
    database.prepare(
      `INSERT INTO sacred_music_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CATALOG_WORK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createSacredMusicPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacred music plans are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Music plans require planner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (typeof input?.workId !== 'string' || !ID_PATTERN.test(input.workId)) invalid('Work is invalid');
  const work = await database.prepare(
    `SELECT id,rights_status,liturgical_approval,status FROM sacred_music_works WHERE id=?`
  ).bind(input.workId).first();
  if (!work || work.status !== 'CATALOGED') throw new HttpError(404, 'Cataloged music work not found');
  if (work.rights_status === 'RESTRICTED') invalid('Restricted works cannot enter celebration plans without separate rights clearance');
  if (work.liturgical_approval === 'PENDING') invalid('Works pending liturgical approval cannot enter approved plans');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const celebrationLabel = textField(input.celebrationLabel, 'Celebration label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-plan.v1',
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    work_id: work.id,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-plan-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const planId = `mus-pln-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mus-cmd-${(await sha256Hex(`${input.requestId}\nplan`)).slice(0, 32)}`;
  const result = {
    plan_id: planId,
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    work_id: work.id,
    rights_status: work.rights_status,
    liturgical_approval: work.liturgical_approval,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacred_music_plans(
        id,public_slug,title,celebration_label,work_id,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'APPROVED','CATHOLIC',?)`
    ).bind(planId, input.publicSlug, title, celebrationLabel, work.id, contentHash),
    database.prepare(
      `INSERT INTO sacred_music_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createSacredMusicRehearsalResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacred music rehearsal resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Rehearsal resources require director authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  if (!['PART_PACKET', 'PRACTICE_AUDIO', 'MIDI', 'SCHEDULE'].includes(input.resourceType)) invalid('Resource type is invalid');
  if (input.rightsAuthorized !== true) invalid('Rehearsal resources require rights authorization');
  if (input.humanReviewed !== true) invalid('Rehearsal resources require human review');
  const plan = await database.prepare(
    `SELECT id,status FROM sacred_music_plans WHERE id=?`
  ).bind(input.planId).first();
  if (!plan || plan.status !== 'APPROVED') throw new HttpError(404, 'Approved music plan not found');
  const accessibleAlternative = textField(input.accessibleAlternative, 'Accessible alternative', {min: 1, max: 400});
  const watermarkOrExpiryNote = textField(input.watermarkOrExpiryNote, 'Watermark or expiry note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-rehearsal-resource.v1',
    plan_id: plan.id,
    resource_type: input.resourceType,
    rights_authorized: 1,
    accessible_alternative: accessibleAlternative,
    watermark_or_expiry_note: watermarkOrExpiryNote,
    human_reviewed: 1,
    status: 'READY',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-rehearsal-resource-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `mus-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mus-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    plan_id: plan.id,
    resource_type: input.resourceType,
    rights_authorized: true,
    accessible_alternative: accessibleAlternative,
    watermark_or_expiry_note: watermarkOrExpiryNote,
    human_reviewed: true,
    status: 'READY',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacred_music_rehearsal_resources(
        id,plan_id,resource_type,rights_authorized,accessible_alternative,watermark_or_expiry_note,human_reviewed,status,faith_scope,content_hash
      ) VALUES(?,?,?,1,?,?,1,'READY','CATHOLIC',?)`
    ).bind(resourceId, plan.id, input.resourceType, accessibleAlternative, watermarkOrExpiryNote, contentHash),
    database.prepare(
      `INSERT INTO sacred_music_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_REHEARSAL_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openSacredMusicEnsemble(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacred music ensembles are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ensembles require director authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.publicRoster === true) invalid('Choir rosters are never public');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-ensemble.v1',
    public_slug: input.publicSlug,
    title,
    public_roster: 0,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-ensemble-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const ensembleId = `mus-ens-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mus-cmd-${(await sha256Hex(`${input.requestId}\nensemble`)).slice(0, 32)}`;
  const result = {
    ensemble_id: ensembleId,
    public_slug: input.publicSlug,
    title,
    public_roster: false,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacred_music_ensembles(
        id,public_slug,title,public_roster,status,faith_scope,content_hash
      ) VALUES(?,?,?,0,'ACTIVE','CATHOLIC',?)`
    ).bind(ensembleId, input.publicSlug, title, contentHash),
    database.prepare(
      `INSERT INTO sacred_music_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_ENSEMBLE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function scheduleSacredMusicRehearsal(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacred music rehearsals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Rehearsal scheduling requires director authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.ensembleId !== 'string' || !ID_PATTERN.test(input.ensembleId)) invalid('Ensemble is invalid');
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  if (input.performanceScored === true) invalid('Choir preparation never uses performance scoring');
  const ensemble = await database.prepare(
    `SELECT id,status,public_roster FROM sacred_music_ensembles WHERE id=?`
  ).bind(input.ensembleId).first();
  if (!ensemble || ensemble.status !== 'ACTIVE' || Number(ensemble.public_roster) !== 0) {
    throw new HttpError(404, 'Sacred music ensemble not found');
  }
  const plan = await database.prepare(
    `SELECT id,status FROM sacred_music_plans WHERE id=?`
  ).bind(input.planId).first();
  if (!plan || plan.status !== 'APPROVED') throw new HttpError(404, 'Approved music plan not found');
  const scheduleLabel = textField(input.scheduleLabel, 'Schedule label', {min: 1, max: 160});
  const assignedPartLabel = textField(input.assignedPartLabel, 'Assigned part label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-rehearsal.v1',
    ensemble_id: ensemble.id,
    plan_id: plan.id,
    schedule_label: scheduleLabel,
    assigned_part_label: assignedPartLabel,
    readiness_status: 'SCHEDULED',
    performance_scored: 0,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacred-music-rehearsal-schedule.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const rehearsalId = `mus-reh-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mus-cmd-${(await sha256Hex(`${input.requestId}\nrehearsal`)).slice(0, 32)}`;
  const result = {
    rehearsal_id: rehearsalId,
    ensemble_id: ensemble.id,
    plan_id: plan.id,
    schedule_label: scheduleLabel,
    assigned_part_label: assignedPartLabel,
    readiness_status: 'SCHEDULED',
    performance_scored: false,
    public_roster: false,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacred_music_rehearsals(
        id,ensemble_id,plan_id,schedule_label,assigned_part_label,readiness_status,performance_scored,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'SCHEDULED',0,'OPEN','CATHOLIC',?)`
    ).bind(rehearsalId, ensemble.id, plan.id, scheduleLabel, assignedPartLabel, contentHash),
    database.prepare(
      `INSERT INTO sacred_music_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SCHEDULE_REHEARSAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
