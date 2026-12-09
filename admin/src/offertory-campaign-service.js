import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CHANGE_ACTIONS = new Set(['ACTIVATE', 'CLOSE', 'CHANGE_GOAL']);
const MIN_GOAL_CENTS = 10_000;
const MAX_GOAL_CENTS = 10_000_000_000;
const PUBLIC_PARISH_STATUSES = ['DIRECTORY_VERIFIED', 'GIVING_PENDING', 'GIVING_ELIGIBLE'];

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid('Request is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function goal(value) {
  if (!Number.isSafeInteger(value) || value < MIN_GOAL_CENTS || value > MAX_GOAL_CENTS) invalid('Campaign goal is invalid');
  return value;
}

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  }
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
}

async function progressFor(database, row) {
  const totals = await database.prepare(
    `SELECT COALESCE(SUM(amount_cents),0) AS pledged_cents,COUNT(*) AS intent_count
     FROM offertory_donation_intents
     WHERE fund_id=? AND status='INTENT_RECORDED'`
  ).bind(row.fund_id).first();
  const pledged = Number(totals?.pledged_cents ?? 0);
  const goalCents = Number(row.goal_cents);
  return {
    goal_cents: goalCents,
    pledged_cents: pledged,
    intent_count: Number(totals?.intent_count ?? 0),
    percent_pledged: Math.floor((pledged * 100) / goalCents),
    // No payment is ever processed by this module, so nothing is received yet.
    received_cents: 0,
    received_basis: 'NO_PAYMENTS_PROCESSED'
  };
}

async function campaignView(database, row) {
  return {
    campaign_id: row.id,
    parish_id: row.parish_id,
    fund_id: row.fund_id,
    public_code: row.public_code,
    title: row.title,
    status: row.status,
    version: Number(row.version),
    payments_processed: false,
    faith_scope: 'CATHOLIC',
    ...(await progressFor(database, row))
  };
}

export async function createOffertoryCampaign(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  if (typeof input?.fundId !== 'string' || !ID_PATTERN.test(input.fundId)) invalid('Fund is invalid');
  const publicCode = textField(input.publicCode, 'Campaign code', {min: 2, max: 40}).toLowerCase();
  if (!CODE_PATTERN.test(publicCode)) invalid('Campaign code is invalid');
  const title = textField(input.title, 'Campaign title', {min: 1, max: 160});
  const goalCents = goal(input.goalCents);
  const fund = await database.prepare(
    `SELECT f.id,f.parish_id,f.status,p.directory_status,p.giving_eligible
     FROM offertory_funds f
     JOIN offertory_parishes p ON p.id=f.parish_id
     WHERE f.id=?`
  ).bind(input.fundId).first();
  if (!fund) throw new HttpError(404, 'Fund not found');
  if (fund.status !== 'ACTIVE') throw new HttpError(409, 'Fund is not active');
  if (fund.directory_status !== 'GIVING_ELIGIBLE' || Number(fund.giving_eligible) !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-campaign.v1',
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    public_code: publicCode,
    title,
    goal_cents: goalCents,
    status: 'DRAFT',
    payments_processed: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-campaign-create.v1',
    request_id: reqId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_campaign_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Campaign retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-campaign-${(await sha256Hex(reqId)).slice(0, 32)}`;
  const eventId = `offertory-cevt-${(await sha256Hex(`${reqId}\ncampaign`)).slice(0, 32)}`;
  const result = {
    campaign_id: id,
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    public_code: publicCode,
    title,
    status: 'DRAFT',
    version: 1,
    payments_processed: false,
    faith_scope: 'CATHOLIC',
    goal_cents: goalCents,
    pledged_cents: 0,
    intent_count: 0,
    percent_pledged: 0,
    received_cents: 0,
    received_basis: 'NO_PAYMENTS_PROCESSED',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_campaigns(id,parish_id,fund_id,public_code,title,goal_cents,status,version,content_hash)
         VALUES(?,?,?,?,?,?,'DRAFT',1,?)`
      ).bind(id, fund.parish_id, input.fundId, publicCode, title, goalCents, contentHash),
      database.prepare(
        `INSERT INTO offertory_campaign_events(id,campaign_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,1,'CREATE',?,?,?,?)`
      ).bind(eventId, id, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      throw new HttpError(409, 'A campaign already exists for this fund or code');
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function changeOffertoryCampaign(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  if (typeof input?.campaignId !== 'string' || !ID_PATTERN.test(input.campaignId)) invalid('Campaign is invalid');
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  if (typeof input.action !== 'string' || !CHANGE_ACTIONS.has(input.action)) invalid('Action is invalid');
  const newGoal = input.action === 'CHANGE_GOAL' ? goal(input.goalCents) : null;
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-campaign-change.v1',
    request_id: reqId,
    campaign_id: input.campaignId,
    expected_version: input.expectedVersion,
    action: input.action,
    goal_cents: newGoal,
    actor: actor.subject
  }));
  const campaign = await database.prepare('SELECT * FROM offertory_campaigns WHERE id=?').bind(input.campaignId).first();
  if (!campaign) throw new HttpError(404, 'Campaign not found');
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_campaign_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Campaign retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (Number(campaign.version) !== input.expectedVersion) {
    throw new HttpError(409, 'Campaign changed since it was read', {
      code: 'CAMPAIGN_VERSION_CONFLICT',
      current_version: Number(campaign.version)
    });
  }
  if (campaign.status === 'CLOSED') throw new HttpError(409, 'Campaign is closed');
  let status = campaign.status;
  let goalCents = Number(campaign.goal_cents);
  if (input.action === 'ACTIVATE') {
    if (campaign.status !== 'DRAFT') throw new HttpError(409, 'Only a draft campaign can be activated');
    status = 'ACTIVE';
  } else if (input.action === 'CLOSE') {
    status = 'CLOSED';
  } else {
    goalCents = newGoal;
  }
  const version = Number(campaign.version) + 1;
  const eventId = `offertory-cevt-${(await sha256Hex(`${reqId}\nchange`)).slice(0, 32)}`;
  const view = await campaignView(database, {...campaign, goal_cents: goalCents, status, version});
  const result = {...view, action: input.action};
  try {
    await database.batch([
      database.prepare(
        `UPDATE offertory_campaigns SET goal_cents=?,status=?,version=?,updated_at=unixepoch()
         WHERE id=? AND version=?`
      ).bind(goalCents, status, version, input.campaignId, input.expectedVersion),
      database.prepare(
        `INSERT INTO offertory_campaign_events(id,campaign_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,?,?,?,?,?,?)`
      ).bind(eventId, input.campaignId, version, input.action, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      throw new HttpError(409, 'Campaign changed since it was read', {code: 'CAMPAIGN_VERSION_CONFLICT'});
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listOffertoryCampaigns(database, parishId) {
  if (typeof parishId !== 'string' || !ID_PATTERN.test(parishId)) invalid('Parish is invalid');
  const rows = await database.prepare(
    `SELECT * FROM offertory_campaigns WHERE parish_id=? ORDER BY created_at DESC,id ASC`
  ).bind(parishId).all();
  const items = [];
  for (const row of rows?.results ?? rows ?? []) items.push(await campaignView(database, row));
  return {parish_id: parishId, faith_scope: 'CATHOLIC', items};
}

// Public, aggregate-only progress: no donor subjects, only ACTIVE campaigns of publicly listed parishes.
export async function listPublicOffertoryCampaigns(database, parishSlug) {
  if (typeof parishSlug !== 'string' || parishSlug.length < 2 || parishSlug.length > 80 || !SLUG_PATTERN.test(parishSlug)) {
    throw new HttpError(404, 'Parish not found');
  }
  const placeholders = PUBLIC_PARISH_STATUSES.map(() => '?').join(',');
  const parish = await database.prepare(
    `SELECT id,public_slug,display_name FROM offertory_parishes
     WHERE public_slug=? AND directory_status IN (${placeholders})`
  ).bind(parishSlug, ...PUBLIC_PARISH_STATUSES).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const rows = await database.prepare(
    `SELECT * FROM offertory_campaigns WHERE parish_id=? AND status='ACTIVE' ORDER BY created_at DESC,id ASC`
  ).bind(parish.id).all();
  const items = [];
  for (const row of rows?.results ?? rows ?? []) {
    const view = await campaignView(database, row);
    items.push({
      campaign_id: view.campaign_id,
      public_code: view.public_code,
      title: view.title,
      goal_cents: view.goal_cents,
      pledged_cents: view.pledged_cents,
      intent_count: view.intent_count,
      percent_pledged: view.percent_pledged,
      received_cents: view.received_cents,
      received_basis: view.received_basis
    });
  }
  return {
    parish_slug: parish.public_slug,
    parish_name: parish.display_name,
    faith_scope: 'CATHOLIC',
    payments_processed: false,
    items
  };
}
