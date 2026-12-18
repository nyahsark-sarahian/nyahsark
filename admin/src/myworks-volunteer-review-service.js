import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const REVIEW_DECISIONS = new Set(['INTEREST_ONLY', 'ELIGIBLE', 'INELIGIBLE']);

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
  if (Array.from(text).length < min || Array.from(text).length > max) invalid(`${label} is invalid`);
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_volunteer_review_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'MyWorks volunteer review retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function reviewMyWorksVolunteerEligibility(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks volunteer review is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.signupId !== 'string' || !ID_PATTERN.test(input.signupId)) invalid('Signup is invalid');
  if (!REVIEW_DECISIONS.has(input.decision)) invalid('Decision is invalid');
  if (input.aiEligibilityDetermination === true) {
    throw new HttpError(400, 'AI eligibility determination is not allowed');
  }
  const signup = await database.prepare(
    `SELECT id,opportunity_id,volunteer_subject,status FROM myworks_volunteer_signups WHERE id=?`
  ).bind(input.signupId).first();
  if (!signup) throw new HttpError(404, 'Volunteer signup not found');
  if (signup.status === 'CANCELLED') throw new HttpError(409, 'Signup is cancelled');
  const note = input.note == null || input.note === ''
    ? null
    : textField(input.note, 'Review note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-review.v1',
    signup_id: signup.id,
    opportunity_id: signup.opportunity_id,
    decision: input.decision,
    ai_eligibility_determination: false,
    assignment: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-review-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `myworks-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-vrcmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    signup_id: signup.id,
    opportunity_id: signup.opportunity_id,
    volunteer_subject: signup.volunteer_subject,
    decision: input.decision,
    assignment: false,
    ai_eligibility_determination: false,
    note,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_volunteer_reviews(
        id,signup_id,opportunity_id,decision,reviewer_subject,note,ai_eligibility_determination,content_hash
      ) VALUES(?,?,?,?,?,?,0,?)`
    ).bind(reviewId, signup.id, signup.opportunity_id, input.decision, actor.subject, note, contentHash),
    database.prepare(
      `INSERT INTO myworks_volunteer_review_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVIEW_ELIGIBILITY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assignMyWorksVolunteer(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks volunteer assignment is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.signupId !== 'string' || !ID_PATTERN.test(input.signupId)) invalid('Signup is invalid');
  const signup = await database.prepare(
    `SELECT id,opportunity_id,volunteer_subject,status FROM myworks_volunteer_signups WHERE id=?`
  ).bind(input.signupId).first();
  if (!signup) throw new HttpError(404, 'Volunteer signup not found');
  if (signup.status === 'CANCELLED') throw new HttpError(409, 'Signup is cancelled');
  const eligible = await database.prepare(
    `SELECT id FROM myworks_volunteer_reviews
     WHERE signup_id=? AND decision='ELIGIBLE'
     ORDER BY created_at DESC LIMIT 1`
  ).bind(signup.id).first();
  if (!eligible) throw new HttpError(409, 'Human eligibility review required before assignment');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-assign.v1',
    signup_id: signup.id,
    decision: 'ASSIGNED',
    ai_eligibility_determination: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-assign-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `myworks-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-vrcmd-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    signup_id: signup.id,
    opportunity_id: signup.opportunity_id,
    volunteer_subject: signup.volunteer_subject,
    decision: 'ASSIGNED',
    assignment: true,
    signup_status: 'CONFIRMED',
    ai_eligibility_determination: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE myworks_volunteer_signups SET status='CONFIRMED',content_hash=?
       WHERE id=? AND status='REQUESTED'`
    ).bind(contentHash, signup.id),
    database.prepare(
      `INSERT INTO myworks_volunteer_reviews(
        id,signup_id,opportunity_id,decision,reviewer_subject,note,ai_eligibility_determination,content_hash
      ) VALUES(?,?,?,'ASSIGNED',?,NULL,0,?)`
    ).bind(reviewId, signup.id, signup.opportunity_id, actor.subject, contentHash),
    database.prepare(
      `INSERT INTO myworks_volunteer_review_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSIGN_VOLUNTEER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function withdrawMyWorksVolunteerInterest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks volunteer withdrawal is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.signupId !== 'string' || !ID_PATTERN.test(input.signupId)) invalid('Signup is invalid');
  const signup = await database.prepare(
    `SELECT id,opportunity_id,volunteer_subject,status FROM myworks_volunteer_signups WHERE id=?`
  ).bind(input.signupId).first();
  if (!signup) throw new HttpError(404, 'Volunteer signup not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== signup.volunteer_subject) {
    throw new HttpError(403, 'Volunteer authorization required');
  }
  if (signup.status === 'CANCELLED') throw new HttpError(409, 'Signup already withdrawn');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-withdraw.v1',
    signup_id: signup.id,
    decision: 'WITHDRAWN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-volunteer-withdraw-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `myworks-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-vrcmd-${(await sha256Hex(`${input.requestId}\nwithdraw`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    signup_id: signup.id,
    opportunity_id: signup.opportunity_id,
    decision: 'WITHDRAWN',
    signup_status: 'CANCELLED',
    future_interest_cancelled: true,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE myworks_volunteer_signups SET status='CANCELLED',content_hash=?
       WHERE id=? AND status IN ('REQUESTED','CONFIRMED')`
    ).bind(contentHash, signup.id),
    database.prepare(
      `UPDATE myworks_mercy_opportunities
       SET signup_count=CASE WHEN signup_count>0 THEN signup_count-1 ELSE 0 END
       WHERE id=?`
    ).bind(signup.opportunity_id),
    database.prepare(
      `INSERT INTO myworks_volunteer_reviews(
        id,signup_id,opportunity_id,decision,reviewer_subject,note,ai_eligibility_determination,content_hash
      ) VALUES(?,?,?,'WITHDRAWN',?,NULL,0,?)`
    ).bind(reviewId, signup.id, signup.opportunity_id, actor.subject, contentHash),
    database.prepare(
      `INSERT INTO myworks_volunteer_review_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'WITHDRAW_INTEREST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function previewMyWorksCharityGift(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks charity gift preview is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.opportunityId !== 'string' || !ID_PATTERN.test(input.opportunityId)) {
    invalid('Opportunity is invalid');
  }
  if (!Number.isSafeInteger(input?.amountMinor) || input.amountMinor < 1) invalid('Amount is invalid');
  if (typeof input?.currency !== 'string' || !CURRENCY_PATTERN.test(input.currency)) invalid('Currency is invalid');
  const donorSubject = typeof input.donorSubject === 'string' && SUBJECT_PATTERN.test(input.donorSubject)
    ? input.donorSubject
    : actor.subject;
  if (actor.subject !== actor.ownerSubject && actor.subject !== donorSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const opportunity = await database.prepare(
    'SELECT id,status FROM myworks_mercy_opportunities WHERE id=?'
  ).bind(input.opportunityId).first();
  if (!opportunity) throw new HttpError(404, 'Opportunity not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-charity-gift-preview.v1',
    opportunity_id: input.opportunityId,
    donor_subject: donorSubject,
    amount_minor: input.amountMinor,
    currency: input.currency,
    status: 'PREVIEW',
    live_payment_executed: false,
    affects_volunteer_eligibility: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-charity-gift-preview-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const previewId = `myworks-gift-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-vrcmd-${(await sha256Hex(`${input.requestId}\ngift`)).slice(0, 32)}`;
  const result = {
    preview_id: previewId,
    opportunity_id: input.opportunityId,
    donor_subject: donorSubject,
    amount_minor: input.amountMinor,
    currency: input.currency,
    status: 'PREVIEW',
    live_payment_executed: false,
    affects_volunteer_eligibility: false,
    confirmed: false,
    notice: 'Charity gift preview only. Live payment stays blocked until authorized.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_charity_gift_previews(
        id,opportunity_id,donor_subject,amount_minor,currency,status,
        live_payment_executed,affects_volunteer_eligibility,content_hash
      ) VALUES(?,?,?,?,?,'PREVIEW',0,0,?)`
    ).bind(previewId, input.opportunityId, donorSubject, input.amountMinor, input.currency, contentHash),
    database.prepare(
      `INSERT INTO myworks_volunteer_review_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PREVIEW_CHARITY_GIFT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listMyWorksVolunteerReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks volunteer review is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,signup_id,opportunity_id,decision,reviewer_subject,note
     FROM myworks_volunteer_reviews
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    assignment: false,
    ai_eligibility_determination: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      review_id: row.id,
      signup_id: row.signup_id,
      opportunity_id: row.opportunity_id,
      decision: row.decision,
      reviewer_subject: row.reviewer_subject,
      note: row.note,
      assignment: false,
      ai_eligibility_determination: false
    }))
  };
}

export async function listMyWorksCharityGiftPreviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks charity gift preview is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,opportunity_id,donor_subject,amount_minor,currency,status
     FROM myworks_charity_gift_previews
     WHERE donor_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_payment_executed: false,
    affects_volunteer_eligibility: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      preview_id: row.id,
      opportunity_id: row.opportunity_id,
      donor_subject: row.donor_subject,
      amount_minor: Number(row.amount_minor),
      currency: row.currency,
      status: row.status,
      live_payment_executed: false,
      affects_volunteer_eligibility: false
    }))
  };
}
