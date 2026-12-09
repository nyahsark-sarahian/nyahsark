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
    'SELECT request_hash,result_json FROM liturgy_rubrics_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Liturgical rubrics retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishLiturgyNorm(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical norms are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Liturgical norm publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['EFFECTIVE', 'SUPERSEDED', 'WITHDRAWN'].includes(input.effectiveStatus || 'EFFECTIVE')) invalid('Effective status is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const celebrationLabel = textField(input.celebrationLabel, 'Celebration label', {min: 1, max: 160});
  const riteLabel = textField(input.riteLabel, 'Rite label', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 80});
  const authorityLabel = textField(input.authorityLabel, 'Authority label', {min: 1, max: 160});
  const effectiveStatus = input.effectiveStatus || 'EFFECTIVE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-norm.v1',
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    rite_label: riteLabel,
    jurisdiction_label: jurisdictionLabel,
    edition_label: editionLabel,
    authority_label: authorityLabel,
    effective_status: effectiveStatus,
    status: 'VERIFIED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-norm-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const normId = `lit-nrm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\nnorm`)).slice(0, 32)}`;
  const result = {
    norm_id: normId,
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    rite_label: riteLabel,
    jurisdiction_label: jurisdictionLabel,
    edition_label: editionLabel,
    authority_label: authorityLabel,
    effective_status: effectiveStatus,
    status: 'VERIFIED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO liturgy_norms(
        id,public_slug,title,celebration_label,rite_label,jurisdiction_label,edition_label,authority_label,effective_status,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'VERIFIED','CATHOLIC',?)`
    ).bind(
      normId, input.publicSlug, title, celebrationLabel, riteLabel, jurisdictionLabel, editionLabel, authorityLabel, effectiveStatus, contentHash
    ),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_NORM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addLiturgyRubricPassage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical rubric passages are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Rubric passage authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.normId !== 'string' || !ID_PATTERN.test(input.normId)) invalid('Norm is invalid');
  const norm = await database.prepare(
    `SELECT id,status FROM liturgy_norms WHERE id=?`
  ).bind(input.normId).first();
  if (!norm || norm.status !== 'VERIFIED') throw new HttpError(404, 'Verified liturgical norm not found');
  const locatorLabel = textField(input.locatorLabel, 'Locator label', {min: 1, max: 160});
  const passageSummary = textField(input.passageSummary, 'Passage summary', {min: 1, max: 800});
  const limitationsSummary = textField(input.limitationsSummary, 'Limitations summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-rubric-passage.v1',
    norm_id: norm.id,
    locator_label: locatorLabel,
    passage_summary: passageSummary,
    limitations_summary: limitationsSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-rubric-passage-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const passageId = `lit-rbc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\nrubric`)).slice(0, 32)}`;
  const result = {
    passage_id: passageId,
    norm_id: norm.id,
    locator_label: locatorLabel,
    passage_summary: passageSummary,
    limitations_summary: limitationsSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO liturgy_rubric_passages(
        id,norm_id,locator_label,passage_summary,limitations_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(passageId, norm.id, locatorLabel, passageSummary, limitationsSummary, contentHash),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_RUBRIC_PASSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchLiturgyNorms(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Liturgical requirement search is temporarily unavailable');
  const celebrationLabel = input.celebrationLabel
    ? textField(input.celebrationLabel, 'Celebration label', {min: 1, max: 160})
    : '';
  const riteLabel = input.riteLabel ? textField(input.riteLabel, 'Rite label', {min: 1, max: 160}) : '';
  const jurisdictionLabel = input.jurisdictionLabel
    ? textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160})
    : '';
  const rows = await database.prepare(
    `SELECT id,public_slug,title,celebration_label,rite_label,jurisdiction_label,edition_label,authority_label,effective_status
     FROM liturgy_norms
     WHERE status='VERIFIED'
       AND (?='' OR celebration_label=?)
       AND (?='' OR rite_label=?)
       AND (?='' OR jurisdiction_label=?)
     ORDER BY title ASC
     LIMIT 50`
  ).bind(
    celebrationLabel, celebrationLabel, riteLabel, riteLabel, jurisdictionLabel, jurisdictionLabel
  ).all();
  return {
    items: (rows.results || []).map((row) => ({
      norm_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      celebration_label: row.celebration_label,
      rite_label: row.rite_label,
      jurisdiction_label: row.jurisdiction_label,
      edition_label: row.edition_label,
      authority_label: row.authority_label,
      effective_status: row.effective_status
    })),
    gaps: (rows.results || []).length ? [] : ['No verified norm matched the exact celebration/rite/jurisdiction filters']
  };
}

export async function runLiturgyApplicability(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical applicability is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Applicability runs require liturgist authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.silentJurisdiction === true) invalid('Jurisdiction may not be chosen silently');
  const celebrationLabel = textField(input.celebrationLabel, 'Celebration label', {min: 1, max: 160});
  const riteLabel = textField(input.riteLabel, 'Rite label', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160});
  const dateLabel = textField(input.dateLabel, 'Date label', {min: 1, max: 40});
  const candidates = await database.prepare(
    `SELECT p.id,p.locator_label,p.passage_summary,p.limitations_summary,n.authority_label,n.edition_label
     FROM liturgy_rubric_passages p
     JOIN liturgy_norms n ON n.id=p.norm_id
     WHERE p.status='ACTIVE' AND n.status='VERIFIED' AND n.effective_status='EFFECTIVE'
       AND n.celebration_label=? AND n.rite_label=? AND n.jurisdiction_label=?
     ORDER BY p.locator_label ASC
     LIMIT 50`
  ).bind(celebrationLabel, riteLabel, jurisdictionLabel).all();
  const items = (candidates.results || []).map((row) => ({
    passage_id: row.id,
    locator_label: row.locator_label,
    passage_summary: row.passage_summary,
    limitations_summary: row.limitations_summary,
    authority_label: row.authority_label,
    edition_label: row.edition_label,
    human_confirmation_required: true
  }));
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-applicability.v1',
    celebration_label: celebrationLabel,
    rite_label: riteLabel,
    jurisdiction_label: jurisdictionLabel,
    date_label: dateLabel,
    silent_jurisdiction: 0,
    human_confirmed: 0,
    candidate_count: items.length,
    status: 'CANDIDATE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-applicability-run.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const runId = `lit-app-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\napplicability`)).slice(0, 32)}`;
  const result = {
    applicability_run_id: runId,
    celebration_label: celebrationLabel,
    rite_label: riteLabel,
    jurisdiction_label: jurisdictionLabel,
    date_label: dateLabel,
    silent_jurisdiction: false,
    human_confirmed: false,
    status: 'CANDIDATE',
    items,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO liturgy_applicability_runs(
        id,celebration_label,rite_label,jurisdiction_label,date_label,silent_jurisdiction,human_confirmed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,0,'CANDIDATE','CATHOLIC',?)`
    ).bind(runId, celebrationLabel, riteLabel, jurisdictionLabel, dateLabel, contentHash),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RUN_APPLICABILITY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function confirmLiturgyApplicability(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical applicability confirmation is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Applicability confirmation requires human liturgist authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.applicabilityRunId !== 'string' || !ID_PATTERN.test(input.applicabilityRunId)) invalid('Applicability run is invalid');
  if (input.humanConfirmed !== true) invalid('Applicability requires explicit human confirmation');
  const run = await database.prepare(
    `SELECT id,status FROM liturgy_applicability_runs WHERE id=?`
  ).bind(input.applicabilityRunId).first();
  if (!run || run.status !== 'CANDIDATE') throw new HttpError(404, 'Applicability run not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-applicability-confirm.v1',
    applicability_run_id: run.id,
    human_confirmed: 1,
    status: 'CONFIRMED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-applicability-confirm-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    applicability_run_id: run.id,
    human_confirmed: true,
    status: 'CONFIRMED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE liturgy_applicability_runs SET status='CONFIRMED', human_confirmed=1 WHERE id=?`
    ).bind(run.id),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CONFIRM_APPLICABILITY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createLiturgyCelebrationPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical celebration plans are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Celebration plans require planner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.validityGuaranteed === true) invalid('Celebration plan approval is never a validity guarantee');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const celebrationLabel = textField(input.celebrationLabel, 'Celebration label', {min: 1, max: 160});
  const prior = await database.prepare(
    `SELECT MAX(version_number) AS max_version FROM liturgy_celebration_plans WHERE public_slug=?`
  ).bind(input.publicSlug).first();
  const versionNumber = Number(prior?.max_version || 0) + 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-celebration-plan.v1',
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    version_number: versionNumber,
    validity_guaranteed: 0,
    status: 'DRAFT',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-celebration-plan-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const planId = `lit-pln-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\nplan`)).slice(0, 32)}`;
  const result = {
    plan_id: planId,
    public_slug: input.publicSlug,
    title,
    celebration_label: celebrationLabel,
    version_number: versionNumber,
    validity_guaranteed: false,
    status: 'DRAFT',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO liturgy_celebration_plans(
        id,public_slug,title,celebration_label,version_number,status,validity_guaranteed,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'DRAFT',0,'CATHOLIC',?)`
    ).bind(planId, input.publicSlug, title, celebrationLabel, versionNumber, contentHash),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addLiturgyPlanItem(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical plan items are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Plan items require planner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  const plan = await database.prepare(
    `SELECT id,status FROM liturgy_celebration_plans WHERE id=?`
  ).bind(input.planId).first();
  if (!plan || !['DRAFT', 'IN_REVIEW'].includes(plan.status)) throw new HttpError(404, 'Celebration plan not found');
  const itemSummary = textField(input.itemSummary, 'Item summary', {min: 1, max: 400});
  const assignee = input.assigneeSubject ? subject(input.assigneeSubject) : null;
  const status = assignee ? 'ASSIGNED' : 'PENDING';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-plan-item.v1',
    plan_id: plan.id,
    item_summary: itemSummary,
    assignee_subject: assignee,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-plan-item-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const itemId = `lit-itm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\nitem`)).slice(0, 32)}`;
  const result = {
    item_id: itemId,
    plan_id: plan.id,
    item_summary: itemSummary,
    assignee_subject: assignee,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO liturgy_plan_items(
        id,plan_id,item_summary,assignee_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'CATHOLIC',?)`
    ).bind(itemId, plan.id, itemSummary, assignee, status, contentHash),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_PLAN_ITEM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function approveLiturgyCelebrationPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Liturgical plan approval is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Celebration plan approval requires clergy or liturgical approver authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  if (input.validityGuaranteed === true) invalid('Celebration plan approval is never a validity guarantee');
  const plan = await database.prepare(
    `SELECT id,status FROM liturgy_celebration_plans WHERE id=?`
  ).bind(input.planId).first();
  if (!plan || !['DRAFT', 'IN_REVIEW'].includes(plan.status)) throw new HttpError(404, 'Celebration plan not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-celebration-plan-approve.v1',
    plan_id: plan.id,
    status: 'APPROVED',
    validity_guaranteed: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.liturgy-celebration-plan-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `lit-cmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    plan_id: plan.id,
    status: 'APPROVED',
    validity_guaranteed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE liturgy_celebration_plans SET status='APPROVED' WHERE id=?`
    ).bind(plan.id),
    database.prepare(
      `INSERT INTO liturgy_rubrics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
