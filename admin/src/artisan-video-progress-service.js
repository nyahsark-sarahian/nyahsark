import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const OBJECT_KEY = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,239}$/;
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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_video_progress_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan video/progress retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishArtisanInstructionalVideo(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Instructional videos are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (typeof input?.objectKey !== 'string' || !OBJECT_KEY.test(input.objectKey)) invalid('Object key is invalid');
  const assignment = await database.prepare('SELECT id FROM artisan_assignments WHERE id=?').bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const accessibilityCaption = textField(input.accessibilityCaption, 'Accessibility caption', {min: 1, max: 800});
  const abilityMatchLabel = textField(input.abilityMatchLabel, 'Ability match label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instructional-video.v1',
    assignment_id: assignment.id, title, object_key: input.objectKey,
    accessibility_caption: accessibilityCaption, ability_match_label: abilityMatchLabel,
    status: 'PUBLISHED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-instructional-video-publish.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const videoId = `artisan-vid-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-vpc-${(await sha256Hex(`${input.requestId}\nvideo`)).slice(0, 32)}`;
  const result = {
    video_id: videoId, assignment_id: assignment.id, title, object_key: input.objectKey,
    accessibility_caption: accessibilityCaption, ability_match_label: abilityMatchLabel,
    status: 'PUBLISHED', private_object: true, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_instructional_videos(
        id,assignment_id,title,object_key,accessibility_caption,ability_match_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(videoId, assignment.id, title, input.objectKey, accessibilityCaption, abilityMatchLabel, contentHash),
    database.prepare(
      `INSERT INTO artisan_video_progress_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_VIDEO',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function grantArtisanVideoAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Instructional video access is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.videoId !== 'string' || !ID_PATTERN.test(input.videoId)) invalid('Video is invalid');
  const participantSubject = subject(input.participantSubject);
  const video = await database.prepare(
    `SELECT id,status,object_key FROM artisan_instructional_videos WHERE id=?`
  ).bind(input.videoId).first();
  if (!video || video.status !== 'PUBLISHED') throw new HttpError(404, 'Published instructional video not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-video-access-grant.v1',
    video_id: video.id, participant_subject: participantSubject, status: 'GRANTED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-video-access-grant.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `artisan-vag-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-vpc-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId, video_id: video.id, participant_subject: participantSubject,
    status: 'GRANTED', authorization_required_on_download: true, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_video_access_grants(
        id,video_id,participant_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,'GRANTED','CATHOLIC',?)`
    ).bind(grantId, video.id, participantSubject, contentHash),
    database.prepare(
      `INSERT INTO artisan_video_progress_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_VIDEO_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function authorizeArtisanVideoDownload(database, videoId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Instructional video access is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof videoId !== 'string' || !ID_PATTERN.test(videoId)) invalid('Video is invalid');
  const video = await database.prepare(
    `SELECT id,object_key,status FROM artisan_instructional_videos WHERE id=?`
  ).bind(videoId).first();
  if (!video || video.status !== 'PUBLISHED') throw new HttpError(404, 'Published instructional video not found');
  if (actor.subject === actor.ownerSubject) {
    return {authorized: true, video_id: video.id, object_key: video.object_key, via: 'OWNER'};
  }
  const grant = await database.prepare(
    `SELECT id,status FROM artisan_video_access_grants WHERE video_id=? AND participant_subject=?`
  ).bind(video.id, actor.subject).first();
  if (!grant || grant.status !== 'GRANTED') throw new HttpError(403, 'Instructional video download is not authorized');
  return {authorized: true, video_id: video.id, object_key: video.object_key, via: 'GRANT'};
}

export async function recordArtisanWorkProgress(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Work progress is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseRanking(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  const progress = Number(input.progressPercent);
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) invalid('Progress percent is invalid');
  const assignment = await database.prepare('SELECT id FROM artisan_assignments WHERE id=?').bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  const participantSubject = subject(actor.subject);
  const noteSummary = input.noteSummary == null || input.noteSummary === ''
    ? null
    : textField(input.noteSummary, 'Note summary', {min: 1, max: 400});
  const status = progress >= 100 ? 'COMPLETED' : progress > 0 ? 'IN_PROGRESS' : 'PAUSED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-work-progress.v1',
    assignment_id: assignment.id, participant_subject: participantSubject,
    progress_percent: progress, note_summary: noteSummary, status, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-work-progress-record.v1',
    request_id: input.requestId, content_hash: contentHash, actor: participantSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const progressId = `artisan-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-vpc-${(await sha256Hex(`${input.requestId}\nprogress`)).slice(0, 32)}`;
  const result = {
    progress_id: progressId, assignment_id: assignment.id, participant_subject: participantSubject,
    progress_percent: progress, status, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_work_progress(
        id,assignment_id,participant_subject,progress_percent,note_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(progressId, assignment.id, participantSubject, progress, noteSummary, status, contentHash),
    database.prepare(
      `INSERT INTO artisan_video_progress_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_PROGRESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function refuseRanking(input) {
  if (input?.rank != null || input?.comparisonRank != null || input?.publicRanking === true) {
    invalid('Public ranking stays off');
  }
}

function progressRow(row) {
  return {
    progress_id: row.id,
    assignment_id: row.assignment_id,
    progress_percent: Number(row.progress_percent),
    note_summary: row.note_summary,
    status: row.status,
    public_ranking: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanWorkProgress(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Work progress is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseRanking(input);
  const listed = isOwner(actor)
    ? await database.prepare(
      `SELECT id,assignment_id,progress_percent,note_summary,status,faith_scope
       FROM artisan_work_progress WHERE faith_scope='CATHOLIC'
       ORDER BY created_at DESC, id DESC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,assignment_id,progress_percent,note_summary,status,faith_scope
       FROM artisan_work_progress
       WHERE participant_subject=? AND faith_scope='CATHOLIC'
       ORDER BY created_at DESC, id DESC LIMIT 20`
    ).bind(actor.subject).all();
  const items = (listed.results || []).map(progressRow);
  return {state: items.length ? 'ready' : 'empty', public_ranking: false, items};
}

export async function getArtisanWorkProgress(database, progressId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Work progress is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseRanking(input);
  if (typeof progressId !== 'string' || !ID_PATTERN.test(progressId)) invalid('Progress is invalid');
  const row = await database.prepare(
    `SELECT id,assignment_id,participant_subject,progress_percent,note_summary,status,faith_scope
     FROM artisan_work_progress WHERE id=?`
  ).bind(progressId).first();
  if (!row) throw new HttpError(404, 'Work progress not found');
  if (!isOwner(actor) && actor.subject !== row.participant_subject) {
    throw new HttpError(403, 'Work progress is not allowed');
  }
  return progressRow(row);
}

export async function listArtisanInstructionalVideos(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Instructional videos are temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,assignment_id,title,object_key,accessibility_caption,ability_match_label,status
     FROM artisan_instructional_videos
     WHERE faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    private_object: true,
    public_ranking: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      video_id: row.id,
      assignment_id: row.assignment_id,
      title: row.title,
      object_key: row.object_key,
      accessibility_caption: row.accessibility_caption,
      ability_match_label: row.ability_match_label,
      status: row.status,
      private_object: true,
      public_ranking: false
    }))
  };
}

export async function listArtisanVideoAccessGrants(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Instructional video access is temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT id,video_id,participant_subject,status
     FROM artisan_video_access_grants
     WHERE faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    authorization_required_on_download: true,
    download_issued: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      grant_id: row.id,
      video_id: row.video_id,
      participant_subject: row.participant_subject,
      status: row.status,
      authorization_required_on_download: true,
      download_issued: false
    }))
  };
}
