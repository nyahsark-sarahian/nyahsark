import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORIES = new Set(['CORPORAL', 'SPIRITUAL']);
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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Volunteer subject is invalid');
  return value;
}

export async function createMyWorksMercyOpportunity(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const publicSlug = textField(input.publicSlug, 'Opportunity slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Opportunity slug is invalid');
  if (!CATEGORIES.has(input.workCategory)) invalid('Work category is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  if (!Number.isSafeInteger(input.capacity) || input.capacity < 1 || input.capacity > 10_000) invalid('Capacity is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-mercy-opportunity.v1',
    public_slug: publicSlug,
    title,
    work_category: input.workCategory,
    summary,
    status: 'OPEN',
    capacity: input.capacity,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-mercy-opportunity-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_mercy_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'MyWorks opportunity retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `myworks-opp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-mcmd-${(await sha256Hex(`${input.requestId}\nopportunity`)).slice(0, 32)}`;
  const result = {
    opportunity_id: id,
    public_slug: publicSlug,
    title,
    work_category: input.workCategory,
    summary,
    status: 'OPEN',
    capacity: input.capacity,
    signup_count: 0,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO myworks_mercy_opportunities(
          id,public_slug,title,work_category,summary,status,capacity,signup_count,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,'OPEN',?,0,'CATHOLIC',?)`
      ).bind(id, publicSlug, title, input.workCategory, summary, input.capacity, contentHash),
      database.prepare(
        `INSERT INTO myworks_mercy_commands(id,opportunity_id,signup_id,request_id,request_hash,action,result_json)
         VALUES(?,?,NULL,?,?,'CREATE_OPPORTUNITY',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Opportunity slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createMyWorksVolunteerSignup(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.opportunityId !== 'string' || !ID_PATTERN.test(input.opportunityId)) invalid('Opportunity is invalid');
  const volunteerSubject = subject(input.volunteerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== volunteerSubject) {
    throw new HttpError(403, 'Volunteer authorization required');
  }
  let accommodationNote = null;
  if (input.accommodationNote != null && input.accommodationNote !== '') {
    accommodationNote = textField(input.accommodationNote, 'Accommodation note', {min: 1, max: 400});
  }
  const opportunity = await database.prepare(
    `SELECT id,status,capacity,signup_count FROM myworks_mercy_opportunities WHERE id=?`
  ).bind(input.opportunityId).first();
  if (!opportunity) throw new HttpError(404, 'Opportunity not found');
  if (opportunity.status !== 'OPEN') throw new HttpError(409, 'Opportunity is not open');
  if (Number(opportunity.signup_count) >= Number(opportunity.capacity)) {
    throw new HttpError(409, 'Opportunity is at capacity');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-signup.v1',
    opportunity_id: input.opportunityId,
    volunteer_subject: volunteerSubject,
    status: 'REQUESTED',
    accommodation_note: accommodationNote,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-signup-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_mercy_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'MyWorks signup retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const signupId = `myworks-signup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-mcmd-${(await sha256Hex(`${input.requestId}\nsignup`)).slice(0, 32)}`;
  const result = {
    signup_id: signupId,
    opportunity_id: input.opportunityId,
    volunteer_subject: volunteerSubject,
    status: 'REQUESTED',
    accommodation_note: accommodationNote,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO myworks_volunteer_signups(
          id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
        ) VALUES(?,?,?,'REQUESTED',?,?)`
      ).bind(signupId, input.opportunityId, volunteerSubject, accommodationNote, contentHash),
      database.prepare(
        `UPDATE myworks_mercy_opportunities SET signup_count=signup_count+1 WHERE id=? AND status='OPEN' AND signup_count<capacity`
      ).bind(input.opportunityId),
      database.prepare(
        `INSERT INTO myworks_mercy_commands(id,opportunity_id,signup_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'CREATE_SIGNUP',?)`
      ).bind(commandId, input.opportunityId, signupId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Volunteer already signed up for this opportunity');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listOwnerVolunteerSignups(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note
     FROM myworks_volunteer_signups
     WHERE volunteer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      signup_id: row.id,
      opportunity_id: row.opportunity_id,
      volunteer_subject: row.volunteer_subject,
      status: row.status,
      accommodation_note: row.accommodation_note
    }))
  };
}

export async function listMyWorksMercyOpportunities(database, {workCategory, limit = 25} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  const safeLimit = Number.isSafeInteger(limit) && limit > 0 && limit <= 100 ? limit : 25;
  let sql = `SELECT id,public_slug,title,work_category,summary,status,capacity,signup_count
             FROM myworks_mercy_opportunities WHERE status='OPEN'`;
  const binds = [];
  if (workCategory) {
    if (!CATEGORIES.has(workCategory)) invalid('Work category is invalid');
    sql += ' AND work_category=?';
    binds.push(workCategory);
  }
  sql += ' ORDER BY title LIMIT ?';
  binds.push(safeLimit);
  const rows = await database.prepare(sql).bind(...binds).all();
  return {
    items: (rows.results || []).map((row) => ({
      opportunity_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      work_category: row.work_category,
      summary: row.summary,
      status: row.status,
      capacity: Number(row.capacity),
      signup_count: Number(row.signup_count),
      faith_scope: 'CATHOLIC'
    })),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}
