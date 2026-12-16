import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const DECISIONS = new Set(['APPROVE', 'CHANGES_REQUIRED', 'REJECT']);
const OPEN_ASSIGNMENT = new Set(['ACCEPTED', 'IN_PROGRESS']);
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

function decisionToStatus(decision) {
  if (decision === 'APPROVE') return 'APPROVED';
  if (decision === 'CHANGES_REQUIRED') return 'CHANGES_REQUIRED';
  return 'REJECTED';
}

export async function createArtisanSubmission(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan submissions are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  const note = input.note == null || input.note === '' ? '' : textField(input.note, 'Note', {min: 1, max: 2000});
  const assisted = input.assisted === true || input.assisted === 1 ? 1 : 0;
  const mediaObjectKey = input.mediaObjectKey == null || input.mediaObjectKey === ''
    ? null
    : textField(input.mediaObjectKey, 'Media object key', {min: 8, max: 240});
  const assignment = await database.prepare(
    `SELECT a.id,a.participant_id,a.status
     FROM artisan_assignments a
     WHERE a.id=?`
  ).bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  if (!OPEN_ASSIGNMENT.has(assignment.status)) {
    throw new HttpError(409, 'Assignment is not open for submissions');
  }
  if (actor.subject !== actor.ownerSubject && actor.subject !== assignment.participant_id) {
    throw new HttpError(403, 'Participant authorization required');
  }
  const latest = await database.prepare(
    'SELECT COALESCE(MAX(version),0) AS version FROM artisan_submissions WHERE assignment_id=?'
  ).bind(input.assignmentId).first();
  const version = Number(latest?.version || 0) + 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-submission.v1',
    assignment_id: input.assignmentId,
    participant_id: assignment.participant_id,
    version,
    note,
    assisted,
    media_object_key: mediaObjectKey
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-submission-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_submission_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan submission retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-sub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-scmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    submission_id: id,
    assignment_id: input.assignmentId,
    participant_id: assignment.participant_id,
    version,
    status: 'RECEIVED',
    note,
    assisted: assisted === 1,
    media_object_key: mediaObjectKey,
    media_scan_state: mediaObjectKey ? 'PENDING' : 'UNAVAILABLE',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_submissions(
        id,assignment_id,participant_id,version,status,note,assisted,media_object_key,media_scan_state,content_hash
      ) VALUES(?,?,?,?,'RECEIVED',?,?,?,?,?)`
    ).bind(
      id,
      input.assignmentId,
      assignment.participant_id,
      version,
      note,
      assisted,
      mediaObjectKey,
      mediaObjectKey ? 'PENDING' : 'UNAVAILABLE',
      contentHash
    ),
    database.prepare(
      `INSERT INTO artisan_submission_commands(id,submission_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reviewArtisanSubmission(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan submissions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.submissionId !== 'string' || !ID_PATTERN.test(input.submissionId)) invalid('Submission is invalid');
  if (!DECISIONS.has(input.decision)) invalid('Decision is invalid');
  const feedback = textField(input.feedback, 'Feedback', {min: 1, max: 4000});
  const rubricVersion = textField(input.rubricVersion || 'qc-rubric-v1', 'Rubric version', {min: 1, max: 80});
  const submission = await database.prepare(
    'SELECT id,status,assignment_id,participant_id,version FROM artisan_submissions WHERE id=?'
  ).bind(input.submissionId).first();
  if (!submission) throw new HttpError(404, 'Submission not found');
  if (submission.status === 'APPROVED' || submission.status === 'REJECTED') {
    throw new HttpError(409, 'Submission already closed');
  }
  const nextStatus = decisionToStatus(input.decision);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-submission-review.v1',
    request_id: input.requestId,
    submission_id: input.submissionId,
    decision: input.decision,
    feedback,
    rubric_version: rubricVersion,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_submission_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan review retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const reviewId = `artisan-qc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-scmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    submission_id: input.submissionId,
    assignment_id: submission.assignment_id,
    participant_id: submission.participant_id,
    version: Number(submission.version),
    decision: input.decision,
    status: nextStatus,
    feedback,
    rubric_version: rubricVersion,
    review_id: reviewId
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_qc_reviews(id,submission_id,request_id,request_hash,decision,feedback,rubric_version)
       VALUES(?,?,?,?,?,?,?)`
    ).bind(reviewId, input.submissionId, input.requestId, requestHash, input.decision, feedback, rubricVersion),
    database.prepare(
      'UPDATE artisan_submissions SET status=? WHERE id=?'
    ).bind(nextStatus, input.submissionId),
    database.prepare(
      `INSERT INTO artisan_submission_commands(id,submission_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'REVIEW',?)`
    ).bind(commandId, input.submissionId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanSubmissions(database, {status} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan submissions are temporarily unavailable');
  let rows;
  if (status) {
    if (!['RECEIVED', 'IN_REVIEW', 'CHANGES_REQUIRED', 'APPROVED', 'REJECTED'].includes(status)) invalid('Status is invalid');
    rows = await database.prepare(
      `SELECT id,assignment_id,participant_id,version,status,note,assisted,media_object_key,media_scan_state,created_at
       FROM artisan_submissions WHERE status=? ORDER BY created_at DESC,id DESC`
    ).bind(status).all();
  } else {
    rows = await database.prepare(
      `SELECT id,assignment_id,participant_id,version,status,note,assisted,media_object_key,media_scan_state,created_at
       FROM artisan_submissions ORDER BY created_at DESC,id DESC`
    ).all();
  }
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      submission_id: row.id,
      assignment_id: row.assignment_id,
      participant_id: row.participant_id,
      version: Number(row.version),
      status: row.status,
      note: row.note,
      assisted: row.assisted === 1,
      media_object_key: row.media_object_key,
      media_scan_state: row.media_scan_state,
      created_at: Number(row.created_at)
    }))
  };
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function refuseMedia(input) {
  if (input?.mediaObjectKey || input?.media_object_key || input?.photo || input?.file) {
    invalid('Photos and files stay off');
  }
}

function reviewRow(row) {
  return {
    review_id: row.id,
    submission_id: row.submission_id,
    decision: row.decision,
    feedback: row.feedback,
    rubric_version: row.rubric_version,
    status: row.submission_status,
    file_uploaded: false
  };
}

export async function listArtisanQcReviews(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan submissions are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseMedia(input);
  const listed = isOwner(actor)
    ? await database.prepare(
      `SELECT r.id,r.submission_id,r.decision,r.feedback,r.rubric_version,s.status AS submission_status
       FROM artisan_qc_reviews r
       JOIN artisan_submissions s ON s.id=r.submission_id
       ORDER BY r.created_at DESC, r.id DESC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT r.id,r.submission_id,r.decision,r.feedback,r.rubric_version,s.status AS submission_status
       FROM artisan_qc_reviews r
       JOIN artisan_submissions s ON s.id=r.submission_id
       JOIN artisan_participants p ON p.id=s.participant_id
       WHERE p.account_subject=?
       ORDER BY r.created_at DESC, r.id DESC LIMIT 20`
    ).bind(actor.subject).all();
  const items = (listed.results || []).map(reviewRow);
  return {state: items.length ? 'ready' : 'empty', file_uploaded: false, items};
}

export async function getArtisanQcReview(database, reviewId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan submissions are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseMedia(input);
  if (typeof reviewId !== 'string' || !ID_PATTERN.test(reviewId)) invalid('Review is invalid');
  const row = await database.prepare(
    `SELECT r.id,r.submission_id,r.decision,r.feedback,r.rubric_version,s.status AS submission_status,p.account_subject
     FROM artisan_qc_reviews r
     JOIN artisan_submissions s ON s.id=r.submission_id
     JOIN artisan_participants p ON p.id=s.participant_id
     WHERE r.id=?`
  ).bind(reviewId).first();
  if (!row) throw new HttpError(404, 'QC review not found');
  if (!isOwner(actor) && actor.subject !== row.account_subject) {
    throw new HttpError(403, 'QC review is not allowed');
  }
  return reviewRow(row);
}
