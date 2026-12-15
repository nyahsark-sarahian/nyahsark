import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CATEGORIES = new Set(['CORPORAL', 'SPIRITUAL']);

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_opportunity_public_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'MyWorks public opportunity retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function commitCommandBatch(database, statements, requestId, requestHash, uniqueConflictMessage) {
  try {
    await database.batch(statements);
    return null;
  } catch (error) {
    const replay = await priorCommand(database, requestId, requestHash);
    if (replay) return replay;
    if (uniqueConflictMessage && String(error).includes('UNIQUE')) {
      throw new HttpError(409, uniqueConflictMessage);
    }
    throw error;
  }
}

function publicItem(row) {
  return {
    opportunity_id: row.opportunity_id,
    public_slug: row.public_slug,
    title: row.title,
    work_category: row.work_category,
    summary: row.summary,
    status: row.status,
    capacity: Number(row.capacity),
    signup_count: Number(row.signup_count),
    seats_remaining: Math.max(0, Number(row.capacity) - Number(row.signup_count)),
    faith_scope: 'CATHOLIC',
    volunteer_subjects_exposed: false,
    accommodation_notes_exposed: false,
    live_payment_executed: false
  };
}

export async function publishMyWorksOpportunityPublic(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.opportunityId !== 'string' || !ID_PATTERN.test(input.opportunityId)) invalid('Opportunity is invalid');
  if (input.aiEligibilityDetermination === true) {
    throw new HttpError(400, 'AI eligibility determination is not allowed');
  }
  const opportunity = await database.prepare(
    `SELECT id,public_slug,title,work_category,summary,status,capacity,signup_count
     FROM myworks_mercy_opportunities WHERE id=?`
  ).bind(input.opportunityId).first();
  if (!opportunity) throw new HttpError(404, 'Opportunity not found');
  if (opportunity.status !== 'OPEN') throw new HttpError(409, 'Only OPEN opportunities can be published publicly');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-opportunity-public.v1',
    opportunity_id: opportunity.id,
    public_slug: opportunity.public_slug,
    title: opportunity.title,
    work_category: opportunity.work_category,
    summary: opportunity.summary,
    capacity: Number(opportunity.capacity),
    signup_count: Number(opportunity.signup_count),
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-opportunity-public-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mwpubcmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const result = {
    ...publicItem({
      opportunity_id: opportunity.id,
      public_slug: opportunity.public_slug,
      title: opportunity.title,
      work_category: opportunity.work_category,
      summary: opportunity.summary,
      status: 'PUBLISHED',
      capacity: opportunity.capacity,
      signup_count: opportunity.signup_count
    }),
    content_hash: contentHash
  };
  const existing = await database.prepare(
    'SELECT opportunity_id FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).bind(opportunity.id).first();
  const statements = [
    database.prepare(
      `INSERT INTO myworks_opportunity_public_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PUBLIC',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ];
  if (existing) {
    statements.unshift(
      database.prepare(
        `UPDATE myworks_opportunity_public_listings
         SET public_slug=?,title=?,work_category=?,summary=?,capacity=?,signup_count=?,
             status='PUBLISHED',content_hash=?,updated_at=unixepoch()
         WHERE opportunity_id=?`
      ).bind(
        opportunity.public_slug,
        opportunity.title,
        opportunity.work_category,
        opportunity.summary,
        opportunity.capacity,
        opportunity.signup_count,
        contentHash,
        opportunity.id
      )
    );
  } else {
    statements.unshift(
      database.prepare(
        `INSERT INTO myworks_opportunity_public_listings(
          opportunity_id,public_slug,title,work_category,summary,capacity,signup_count,
          status,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
      ).bind(
        opportunity.id,
        opportunity.public_slug,
        opportunity.title,
        opportunity.work_category,
        opportunity.summary,
        opportunity.capacity,
        opportunity.signup_count,
        contentHash
      )
    );
  }
  const concurrentReplay = await commitCommandBatch(
    database,
    statements,
    input.requestId,
    requestHash,
    'Public opportunity slug already exists'
  );
  if (concurrentReplay) return concurrentReplay;
  return {...result, idempotent: false};
}

export async function withdrawMyWorksOpportunityPublic(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.opportunityId !== 'string' || !ID_PATTERN.test(input.opportunityId)) invalid('Opportunity is invalid');
  const listing = await database.prepare(
    'SELECT * FROM myworks_opportunity_public_listings WHERE opportunity_id=?'
  ).bind(input.opportunityId).first();
  if (!listing) throw new HttpError(404, 'Public opportunity listing not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-opportunity-public.v1',
    opportunity_id: listing.opportunity_id,
    status: 'WITHDRAWN',
    prior_content_hash: listing.content_hash
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-opportunity-public-withdraw.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mwpubcmd-${(await sha256Hex(`${input.requestId}\nwithdraw`)).slice(0, 32)}`;
  const result = {
    ...publicItem({...listing, status: 'WITHDRAWN'}),
    content_hash: contentHash
  };
  const concurrentReplay = await commitCommandBatch(database, [
    database.prepare(
      `UPDATE myworks_opportunity_public_listings
       SET status='WITHDRAWN',content_hash=?,updated_at=unixepoch()
       WHERE opportunity_id=?`
    ).bind(contentHash, listing.opportunity_id),
    database.prepare(
      `INSERT INTO myworks_opportunity_public_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'WITHDRAW_PUBLIC',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (concurrentReplay) return concurrentReplay;
  return {...result, idempotent: false};
}

export async function listMyWorksOpportunityPublic(database, {workCategory, limit = 25} = {}) {
  if (!database?.prepare) {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  const safeLimit = Number.isSafeInteger(limit) && limit > 0 && limit <= 100 ? limit : 25;
  let sql = `SELECT p.opportunity_id,p.public_slug,p.title,p.work_category,p.summary,
                    p.status,o.capacity,o.signup_count
             FROM myworks_opportunity_public_listings p
             JOIN myworks_mercy_opportunities o ON o.id=p.opportunity_id
             WHERE p.status='PUBLISHED' AND o.status='OPEN'`;
  const binds = [];
  if (workCategory) {
    if (!CATEGORIES.has(workCategory)) invalid('Work category is invalid');
    sql += ' AND p.work_category=?';
    binds.push(workCategory);
  }
  sql += ' ORDER BY p.title LIMIT ?';
  binds.push(safeLimit);
  const rows = await database.prepare(sql).bind(...binds).all();
  return {
    items: (rows.results || []).map(publicItem),
    has_more: false,
    faith_scope: 'CATHOLIC',
    volunteer_subjects_exposed: false,
    accommodation_notes_exposed: false,
    live_payment_executed: false
  };
}

export async function getMyWorksOpportunityPublic(database, publicSlugOrId) {
  if (!database?.prepare) {
    throw new HttpError(503, 'MyWorks opportunities are temporarily unavailable');
  }
  if (typeof publicSlugOrId !== 'string' || publicSlugOrId.length < 2 || publicSlugOrId.length > 80) {
    throw new HttpError(404, 'Opportunity not found');
  }
  const byId = ID_PATTERN.test(publicSlugOrId)
    ? await database.prepare(
      `SELECT p.opportunity_id,p.public_slug,p.title,p.work_category,p.summary,
              p.status,o.capacity,o.signup_count
       FROM myworks_opportunity_public_listings p
       JOIN myworks_mercy_opportunities o ON o.id=p.opportunity_id
       WHERE p.opportunity_id=? AND p.status='PUBLISHED' AND o.status='OPEN'`
    ).bind(publicSlugOrId).first()
    : null;
  const row = byId || await database.prepare(
    `SELECT p.opportunity_id,p.public_slug,p.title,p.work_category,p.summary,
            p.status,o.capacity,o.signup_count
     FROM myworks_opportunity_public_listings p
     JOIN myworks_mercy_opportunities o ON o.id=p.opportunity_id
     WHERE p.public_slug=? AND p.status='PUBLISHED' AND o.status='OPEN'`
  ).bind(publicSlugOrId).first();
  if (!row) throw new HttpError(404, 'Opportunity not found');
  return publicItem(row);
}
