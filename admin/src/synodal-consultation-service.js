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
    'SELECT request_hash,result_json FROM synod_consultation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Synodal consultation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openSynodConsultation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal consultations are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Consultation setup requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['PUBLIC', 'INVITED', 'ANONYMOUS', 'PSEUDONYMOUS', 'IDENTIFIED'].includes(input.participationMode)) {
    invalid('Participation mode is invalid');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const purposeSummary = textField(input.purposeSummary, 'Purpose summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-consultation.v1',
    public_slug: input.publicSlug,
    title,
    purpose_summary: purposeSummary,
    participation_mode: input.participationMode,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-consultation-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const consultationId = `syn-con-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nconsultation`)).slice(0, 32)}`;
  const result = {
    consultation_id: consultationId,
    public_slug: input.publicSlug,
    title,
    purpose_summary: purposeSummary,
    participation_mode: input.participationMode,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_consultations(
        id,public_slug,title,purpose_summary,participation_mode,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(consultationId, input.publicSlug, title, purposeSummary, input.participationMode, contentHash),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_CONSULTATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function grantSynodParticipation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal participation grants are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Participation grants require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.consultationId !== 'string' || !ID_PATTERN.test(input.consultationId)) invalid('Consultation is invalid');
  const consultation = await database.prepare(
    `SELECT id,status FROM synod_consultations WHERE id=?`
  ).bind(input.consultationId).first();
  if (!consultation || consultation.status !== 'OPEN') throw new HttpError(404, 'Synodal consultation not found');
  const participant = subject(input.participantSubject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-participation-grant.v1',
    consultation_id: consultation.id,
    participant_subject: participant,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-participation-grant.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `syn-grn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId,
    consultation_id: consultation.id,
    participant_subject: participant,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_participation_grants(
        id,consultation_id,participant_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(grantId, consultation.id, participant, contentHash),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_PARTICIPATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitSynodResponse(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal responses are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Response submission requires authorized participant scope');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.consultationId !== 'string' || !ID_PATTERN.test(input.consultationId)) invalid('Consultation is invalid');
  if (!['IDENTIFIED', 'PSEUDONYMOUS', 'ANONYMOUS'].includes(input.privacyChoice)) invalid('Privacy choice is invalid');
  const consultation = await database.prepare(
    `SELECT id,status,participation_mode FROM synod_consultations WHERE id=?`
  ).bind(input.consultationId).first();
  if (!consultation || consultation.status !== 'OPEN') throw new HttpError(404, 'Synodal consultation not found');
  const participant = subject(input.participantSubject || actor.subject);
  if (consultation.participation_mode === 'INVITED') {
    const grant = await database.prepare(
      `SELECT id FROM synod_participation_grants
       WHERE consultation_id=? AND participant_subject=? AND status='ACTIVE'`
    ).bind(consultation.id, participant).first();
    if (!grant) throw new HttpError(403, 'Participation grant required');
  }
  const answerSummary = textField(input.answerSummary, 'Answer summary', {min: 1, max: 2000});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-response.v1',
    consultation_id: consultation.id,
    participant_subject: participant,
    answer_summary: answerSummary,
    privacy_choice: input.privacyChoice,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-response-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const responseId = `syn-rsp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const acknowledgmentCode = `ack-${(await sha256Hex(`${input.requestId}\nack`)).slice(0, 24)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nresponse`)).slice(0, 32)}`;
  const result = {
    response_id: responseId,
    consultation_id: consultation.id,
    participant_subject: input.privacyChoice === 'ANONYMOUS' ? null : participant,
    privacy_choice: input.privacyChoice,
    status: 'SUBMITTED',
    acknowledgment_code: acknowledgmentCode,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_consultation_responses(
        id,consultation_id,participant_subject,answer_summary,privacy_choice,status,acknowledgment_code,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'SUBMITTED',?,'CATHOLIC',?)`
    ).bind(
      responseId, consultation.id, participant, answerSummary, input.privacyChoice, acknowledgmentCode, contentHash
    ),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_RESPONSE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function withdrawSynodResponse(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal response withdrawal is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Response withdrawal requires authorized participant scope');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.responseId !== 'string' || !ID_PATTERN.test(input.responseId)) invalid('Response is invalid');
  const response = await database.prepare(
    `SELECT id,status FROM synod_consultation_responses WHERE id=?`
  ).bind(input.responseId).first();
  if (!response || !['SUBMITTED', 'AMENDED'].includes(response.status)) throw new HttpError(404, 'Synodal response not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-response-withdraw.v1',
    response_id: response.id,
    status: 'WITHDRAWN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-response-withdraw-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nwithdraw`)).slice(0, 32)}`;
  const result = {
    response_id: response.id,
    status: 'WITHDRAWN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE synod_consultation_responses SET status='WITHDRAWN' WHERE id=?`
    ).bind(response.id),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'WITHDRAW_RESPONSE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishSynodMaterial(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal materials are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Material publication requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.consultationId !== 'string' || !ID_PATTERN.test(input.consultationId)) invalid('Consultation is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.status === 'DRAFT') invalid('Draft materials are not published');
  const consultation = await database.prepare(
    `SELECT id FROM synod_consultations WHERE id=?`
  ).bind(input.consultationId).first();
  if (!consultation) throw new HttpError(404, 'Synodal consultation not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  const languageTag = textField(input.languageTag || 'en', 'Language tag', {min: 2, max: 16});
  const bodySummary = textField(input.bodySummary, 'Body summary', {min: 1, max: 2000});
  const prior = await database.prepare(
    `SELECT MAX(version_number) AS max_version FROM synod_discussion_materials
     WHERE consultation_id=? AND public_slug=?`
  ).bind(consultation.id, input.publicSlug).first();
  const versionNumber = Number(prior?.max_version || 0) + 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-material.v1',
    consultation_id: consultation.id,
    public_slug: input.publicSlug,
    title,
    source_label: sourceLabel,
    language_tag: languageTag,
    body_summary: bodySummary,
    version_number: versionNumber,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-material-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const materialId = `syn-mat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nmaterial`)).slice(0, 32)}`;
  const result = {
    material_id: materialId,
    consultation_id: consultation.id,
    public_slug: input.publicSlug,
    title,
    source_label: sourceLabel,
    language_tag: languageTag,
    version_number: versionNumber,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_discussion_materials(
        id,consultation_id,public_slug,title,source_label,language_tag,body_summary,version_number,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'APPROVED','CATHOLIC',?)`
    ).bind(
      materialId, consultation.id, input.publicSlug, title, sourceLabel, languageTag, bodySummary, versionNumber, contentHash
    ),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_MATERIAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSynodMaterials(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Synodal materials are temporarily unavailable');
  if (typeof input?.consultationId !== 'string' || !ID_PATTERN.test(input.consultationId)) invalid('Consultation is invalid');
  const rows = await database.prepare(
    `SELECT id,public_slug,title,source_label,language_tag,version_number,status
     FROM synod_discussion_materials
     WHERE consultation_id=? AND status='APPROVED'
     ORDER BY public_slug ASC, version_number DESC
     LIMIT 50`
  ).bind(input.consultationId).all();
  return {
    items: (rows.results || []).map((row) => ({
      material_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      source_label: row.source_label,
      language_tag: row.language_tag,
      version_number: row.version_number,
      status: row.status
    }))
  };
}

export async function recordSynodMaterialProgress(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal material progress is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Material progress requires authorized participant scope');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.materialId !== 'string' || !ID_PATTERN.test(input.materialId)) invalid('Material is invalid');
  const progressPercent = Number(input.progressPercent);
  if (!Number.isInteger(progressPercent) || progressPercent < 0 || progressPercent > 100) invalid('Progress percent is invalid');
  const material = await database.prepare(
    `SELECT id,status FROM synod_discussion_materials WHERE id=?`
  ).bind(input.materialId).first();
  if (!material || material.status !== 'APPROVED') throw new HttpError(404, 'Approved material not found');
  const participant = subject(input.participantSubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-material-progress.v1',
    material_id: material.id,
    participant_subject: participant,
    progress_percent: progressPercent,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-material-progress-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const progressId = `syn-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nprogress`)).slice(0, 32)}`;
  const result = {
    progress_id: progressId,
    material_id: material.id,
    participant_subject: participant,
    progress_percent: progressPercent,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_material_progress(
        id,material_id,participant_subject,progress_percent,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'RECORDED','CATHOLIC',?)
       ON CONFLICT(material_id,participant_subject) DO UPDATE SET
         progress_percent=excluded.progress_percent,
         content_hash=excluded.content_hash`
    ).bind(progressId, material.id, participant, progressPercent, contentHash),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_MATERIAL_PROGRESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerSynodSynthesisThemes(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Synodal synthesis themes are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,theme_label,theme_summary,source_link_summary,status
     FROM synod_synthesis_themes
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      theme_id: row.id,
      theme_label: row.theme_label,
      theme_summary: row.theme_summary,
      source_link_summary: row.source_link_summary,
      status: row.status
    }))
  };
}

export async function createSynodSynthesis(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal synthesis is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Synthesis drafting requires synthesizer authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.consultationId !== 'string' || !ID_PATTERN.test(input.consultationId)) invalid('Consultation is invalid');
  if (input.aiFinalConclusion === true) invalid('AI cannot author a final consultation conclusion');
  if (input.humanApproved === true) invalid('Synthesis drafts require a separate human approval step');
  const consultation = await database.prepare(
    `SELECT id FROM synod_consultations WHERE id=?`
  ).bind(input.consultationId).first();
  if (!consultation) throw new HttpError(404, 'Synodal consultation not found');
  const methodSummary = textField(input.methodSummary, 'Method summary', {min: 1, max: 800});
  const coverageSummary = textField(input.coverageSummary, 'Coverage summary', {min: 1, max: 800});
  const minorityThemesSummary = textField(input.minorityThemesSummary, 'Minority themes summary', {min: 1, max: 800});
  const themeLabel = textField(input.themeLabel || 'Collective theme', 'Theme label', {min: 1, max: 160});
  const themeSummary = textField(input.themeSummary || minorityThemesSummary, 'Theme summary', {min: 1, max: 800});
  const sourceLinkSummary = textField(input.sourceLinkSummary || 'Linked to de-identified response set', 'Source link summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-synthesis.v1',
    consultation_id: consultation.id,
    method_summary: methodSummary,
    coverage_summary: coverageSummary,
    minority_themes_summary: minorityThemesSummary,
    status: 'DRAFT',
    ai_final_conclusion: 0,
    human_approved: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-synthesis-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const synthesisId = `syn-syn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const themeId = `syn-thm-${(await sha256Hex(`${input.requestId}\ntheme`)).slice(0, 32)}`;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\nsynthesis`)).slice(0, 32)}`;
  const result = {
    synthesis_run_id: synthesisId,
    consultation_id: consultation.id,
    method_summary: methodSummary,
    coverage_summary: coverageSummary,
    minority_themes_summary: minorityThemesSummary,
    theme_id: themeId,
    theme_label: themeLabel,
    status: 'DRAFT',
    ai_final_conclusion: false,
    human_approved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO synod_synthesis_runs(
        id,consultation_id,method_summary,coverage_summary,minority_themes_summary,status,ai_final_conclusion,human_approved,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'DRAFT',0,0,'CATHOLIC',?)`
    ).bind(synthesisId, consultation.id, methodSummary, coverageSummary, minorityThemesSummary, contentHash),
    database.prepare(
      `INSERT INTO synod_synthesis_themes(
        id,synthesis_run_id,theme_label,theme_summary,source_link_summary,minority_flag,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,'RECORDED','CATHOLIC',?)`
    ).bind(themeId, synthesisId, themeLabel, themeSummary, sourceLinkSummary, contentHash),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_SYNTHESIS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function approveSynodSynthesis(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Synodal synthesis approval is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Synthesis approval requires human approver authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.synthesisRunId !== 'string' || !ID_PATTERN.test(input.synthesisRunId)) invalid('Synthesis run is invalid');
  if (input.humanApproved !== true) invalid('Synthesis approval requires explicit human approval');
  if (input.aiFinalConclusion === true) invalid('AI cannot author a final consultation conclusion');
  const synthesis = await database.prepare(
    `SELECT id,status FROM synod_synthesis_runs WHERE id=?`
  ).bind(input.synthesisRunId).first();
  if (!synthesis || !['DRAFT', 'IN_REVIEW'].includes(synthesis.status)) throw new HttpError(404, 'Synthesis run not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-synthesis-approve.v1',
    synthesis_run_id: synthesis.id,
    status: 'APPROVED',
    ai_final_conclusion: 0,
    human_approved: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.synod-synthesis-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `syn-cmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    synthesis_run_id: synthesis.id,
    status: 'APPROVED',
    ai_final_conclusion: false,
    human_approved: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE synod_synthesis_runs SET status='APPROVED', human_approved=1 WHERE id=?`
    ).bind(synthesis.id),
    database.prepare(
      `INSERT INTO synod_consultation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_SYNTHESIS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
