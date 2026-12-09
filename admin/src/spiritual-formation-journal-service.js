import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CIPHER_PATTERN = /^[A-Za-z0-9+/=._:-]{8,4000}$/;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function cipherField(value, label) {
  if (typeof value !== 'string' || !CIPHER_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid(`${label} is invalid`);
  }
  return value;
}

function rejectPlaintext(input) {
  if (input?.plaintext != null || input?.plainText != null || input?.cleartext != null) {
    invalid('Plaintext journal content is never accepted by the server');
  }
}

function rejectInference(input) {
  if (input?.spiritualState != null || input?.inferredState != null || input?.rank != null) {
    invalid('Spiritual state inference is forbidden');
  }
  if (input?.punitiveStreak === true || input?.streakPenalty != null) {
    invalid('Punitive streak tracking is forbidden');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM formation_journal_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Formation journal retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function requireOwnerActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return subject(actor.subject);
}

export async function createEncryptedFormationEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation journal entries are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectPlaintext(input);
  rejectInference(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const ciphertextBlob = cipherField(input.ciphertextBlob, 'Ciphertext blob');
  const keyEnvelope = cipherField(input.keyEnvelope, 'Key envelope');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-encrypted-entry.v1',
    owner_subject: ownerSubject,
    ciphertext_blob: ciphertextBlob,
    key_envelope: keyEnvelope,
    sealed: 0,
    plaintext_retained: 0,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-encrypted-entry-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const entryId = `frm-ent-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\nentry`)).slice(0, 32)}`;
  const result = {
    entry_id: entryId,
    owner_subject: ownerSubject,
    sealed: false,
    plaintext_retained: false,
    server_can_read_plaintext: false,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_encrypted_entries(
        id,owner_subject,ciphertext_blob,key_envelope,sealed,plaintext_retained,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,0,0,'ACTIVE','CATHOLIC',?)`
    ).bind(entryId, ownerSubject, ciphertextBlob, keyEnvelope, contentHash),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_ENCRYPTED_ENTRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function sealFormationEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation journal seals are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectPlaintext(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.entryId !== 'string' || !ID_PATTERN.test(input.entryId)) invalid('Entry is invalid');
  const entry = await database.prepare(
    `SELECT id,owner_subject,sealed,status,content_hash FROM formation_encrypted_entries WHERE id=?`
  ).bind(input.entryId).first();
  if (!entry || entry.owner_subject !== ownerSubject) throw new HttpError(404, 'Encrypted entry not found');
  if (entry.status === 'REVOKED') invalid('Revoked entries cannot be sealed');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-encrypted-entry-seal.v1',
    entry_id: entry.id,
    owner_subject: ownerSubject,
    sealed: 1,
    status: 'SEALED',
    prior_content_hash: entry.content_hash,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-encrypted-entry-seal.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\nseal`)).slice(0, 32)}`;
  const result = {
    entry_id: entry.id,
    owner_subject: ownerSubject,
    sealed: true,
    plaintext_retained: false,
    server_can_read_plaintext: false,
    status: 'SEALED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  if (entry.sealed === 1 || entry.status === 'SEALED') {
    await database.batch([
      database.prepare(
        `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'SEAL_ENTRY',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
    return {...result, idempotent: false};
  }
  await database.batch([
    database.prepare(
      `UPDATE formation_encrypted_entries SET sealed=1, status='SEALED', content_hash=? WHERE id=? AND owner_subject=?`
    ).bind(contentHash, entry.id, ownerSubject),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SEAL_ENTRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addFormationReadingItem(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation reading items are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectInference(input);
  if (input?.publicMetadataLeaked === true) invalid('Reading choices must not leak into public metadata');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  const privateNoteSummary = input.privateNoteSummary == null
    ? null
    : textField(input.privateNoteSummary, 'Private note summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-reading-item.v1',
    owner_subject: ownerSubject,
    title,
    source_label: sourceLabel,
    private_note_summary: privateNoteSummary,
    public_metadata_leaked: 0,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-reading-item-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const readingItemId = `frm-rdg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\nreading`)).slice(0, 32)}`;
  const result = {
    reading_item_id: readingItemId,
    owner_subject: ownerSubject,
    title,
    source_label: sourceLabel,
    public_metadata_leaked: false,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_reading_items(
        id,owner_subject,title,source_label,private_note_summary,public_metadata_leaked,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'QUEUED','CATHOLIC',?)`
    ).bind(readingItemId, ownerSubject, title, sourceLabel, privateNoteSummary, contentHash),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_READING_ITEM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function updateFormationReadingProgress(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation reading progress is temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectInference(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.readingItemId !== 'string' || !ID_PATTERN.test(input.readingItemId)) invalid('Reading item is invalid');
  const progress = Number(input.progressPercent);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) invalid('Progress percent is invalid');
  const item = await database.prepare(
    `SELECT id,owner_subject,status FROM formation_reading_items WHERE id=?`
  ).bind(input.readingItemId).first();
  if (!item || item.owner_subject !== ownerSubject) throw new HttpError(404, 'Reading item not found');
  const nextStatus = progress >= 100 ? 'COMPLETED' : progress > 0 ? 'IN_PROGRESS' : 'QUEUED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-reading-progress.v1',
    reading_item_id: item.id,
    progress_percent: progress,
    reading_status: nextStatus,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-reading-progress-update.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const progressId = `frm-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\nprogress`)).slice(0, 32)}`;
  const result = {
    progress_id: progressId,
    reading_item_id: item.id,
    progress_percent: progress,
    reading_status: nextStatus,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_reading_progress(
        id,reading_item_id,progress_percent,status,faith_scope,content_hash
      ) VALUES(?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(progressId, item.id, progress, contentHash),
    database.prepare(
      `UPDATE formation_reading_items SET status=? WHERE id=? AND owner_subject=?`
    ).bind(nextStatus, item.id, ownerSubject),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPDATE_READING_PROGRESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createFormationGoal(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation goals are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectInference(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const goalSummary = textField(input.goalSummary, 'Goal summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal.v1',
    owner_subject: ownerSubject,
    title,
    goal_summary: goalSummary,
    status: 'ACTIVE',
    punitive_streak: 0,
    spiritual_state_inferred: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const goalId = `frm-gol-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\ngoal`)).slice(0, 32)}`;
  const result = {
    goal_id: goalId,
    owner_subject: ownerSubject,
    title,
    goal_summary: goalSummary,
    status: 'ACTIVE',
    punitive_streak: false,
    spiritual_state_inferred: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_goals(
        id,owner_subject,title,goal_summary,status,punitive_streak,spiritual_state_inferred,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE',0,0,'CATHOLIC',?)`
    ).bind(goalId, ownerSubject, title, goalSummary, contentHash),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_GOAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function checkinFormationGoal(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation goal check-ins are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectInference(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.goalId !== 'string' || !ID_PATTERN.test(input.goalId)) invalid('Goal is invalid');
  const checkinSummary = textField(input.checkinSummary, 'Check-in summary', {min: 1, max: 800});
  const goal = await database.prepare(
    `SELECT id,owner_subject,status FROM formation_goals WHERE id=?`
  ).bind(input.goalId).first();
  if (!goal || goal.owner_subject !== ownerSubject) throw new HttpError(404, 'Formation goal not found');
  if (goal.status === 'ARCHIVED') invalid('Archived goals cannot receive check-ins');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal-checkin.v1',
    goal_id: goal.id,
    checkin_summary: checkinSummary,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal-checkin.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const checkinId = `frm-chk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\ncheckin`)).slice(0, 32)}`;
  const result = {
    checkin_id: checkinId,
    goal_id: goal.id,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_goal_checkins(
        id,goal_id,checkin_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(checkinId, goal.id, checkinSummary, contentHash),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CHECKIN_GOAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function pauseOrCompleteFormationGoal(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation goal status updates are temporarily unavailable');
  }
  const ownerSubject = requireOwnerActor(actor);
  rejectInference(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.goalId !== 'string' || !ID_PATTERN.test(input.goalId)) invalid('Goal is invalid');
  if (!['PAUSED', 'COMPLETED', 'REVISED'].includes(input.status)) invalid('Goal status is invalid');
  const goal = await database.prepare(
    `SELECT id,owner_subject,status,content_hash FROM formation_goals WHERE id=?`
  ).bind(input.goalId).first();
  if (!goal || goal.owner_subject !== ownerSubject) throw new HttpError(404, 'Formation goal not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal-status.v1',
    goal_id: goal.id,
    status: input.status,
    punitive_streak: 0,
    spiritual_state_inferred: 0,
    prior_content_hash: goal.content_hash,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-goal-status.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `frm-cmd-${(await sha256Hex(`${input.requestId}\ngoal-status`)).slice(0, 32)}`;
  const result = {
    goal_id: goal.id,
    status: input.status,
    punitive_streak: false,
    spiritual_state_inferred: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE formation_goals SET status=?, content_hash=? WHERE id=? AND owner_subject=?`
    ).bind(input.status, contentHash, goal.id, ownerSubject),
    database.prepare(
      `INSERT INTO formation_journal_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PAUSE_OR_COMPLETE_GOAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
