import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_memorial_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Rosary memorial retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createRosaryMemorialCampaign(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary memorial campaigns are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.organizationId !== 'string' || !ID_PATTERN.test(input.organizationId)) {
    invalid('Organization is invalid');
  }
  const publicSlug = textField(input.publicSlug, 'Campaign slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Campaign slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const beneficiaryLabel = textField(input.beneficiaryLabel, 'Beneficiary', {min: 1, max: 160});
  const purpose = textField(input.purpose, 'Purpose', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-campaign.v1',
    public_slug: publicSlug,
    title,
    beneficiary_label: beneficiaryLabel,
    purpose,
    organization_id: input.organizationId,
    status: 'DRAFT',
    live_eligible: false,
    prayer_charged: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-campaign-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `rosary-camp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-mcmd-${(await sha256Hex(`${input.requestId}\ncampaign`)).slice(0, 32)}`;
  const result = {
    campaign_id: id,
    public_slug: publicSlug,
    title,
    beneficiary_label: beneficiaryLabel,
    purpose,
    organization_id: input.organizationId,
    status: 'DRAFT',
    live_eligible: false,
    prayer_charged: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_memorial_campaigns(
          id,public_slug,title,beneficiary_label,purpose,status,organization_id,live_eligible,content_hash
        ) VALUES(?,?,?,?,?,'DRAFT',?,0,?)`
      ).bind(id, publicSlug, title, beneficiaryLabel, purpose, input.organizationId, contentHash),
      database.prepare(
        `INSERT INTO rosary_memorial_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'CREATE_CAMPAIGN',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Campaign slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listMemorialCampaigns(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary memorial campaigns are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,title,beneficiary_label,purpose,organization_id,status,live_eligible
     FROM rosary_memorial_campaigns
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      campaign_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      beneficiary_label: row.beneficiary_label,
      purpose: row.purpose,
      organization_id: row.organization_id,
      live_eligible: Number(row.live_eligible) === 1,
      status: row.status
    }))
  };
}

export async function publishRosaryMemorialCampaign(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary memorial campaigns are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.campaignId !== 'string' || !ID_PATTERN.test(input.campaignId)) invalid('Campaign is invalid');
  const campaign = await database.prepare(
    'SELECT id,status,organization_id FROM rosary_memorial_campaigns WHERE id=?'
  ).bind(input.campaignId).first();
  if (!campaign) throw new HttpError(404, 'Campaign not found');
  if (input.organizationId && input.organizationId !== campaign.organization_id) {
    throw new HttpError(403, 'Organization scope mismatch');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-campaign-publish.v1',
    campaign_id: campaign.id,
    status: 'PUBLISHED',
    live_eligible: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-campaign-publish-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (campaign.status !== 'DRAFT' && campaign.status !== 'REVIEW') {
    throw new HttpError(409, 'Campaign is not publishable');
  }
  const commandId = `rosary-mcmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const result = {
    campaign_id: campaign.id,
    status: 'PUBLISHED',
    live_eligible: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_memorial_campaigns
       SET status='PUBLISHED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('DRAFT','REVIEW')`
    ).bind(contentHash, campaign.id),
    database.prepare(
      `INSERT INTO rosary_memorial_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_CAMPAIGN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function startRosaryMemorialSandboxCheckout(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary memorial donations are temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.campaignId !== 'string' || !ID_PATTERN.test(input.campaignId)) invalid('Campaign is invalid');
  if (!Number.isSafeInteger(input?.amountMinor) || input.amountMinor < 1) invalid('Amount is invalid');
  if (typeof input?.currency !== 'string' || !CURRENCY_PATTERN.test(input.currency)) invalid('Currency is invalid');
  if (input.chargeForPrayer === true) throw new HttpError(400, 'Prayer cannot be charged');
  const campaign = await database.prepare(
    'SELECT id,status,organization_id FROM rosary_memorial_campaigns WHERE id=?'
  ).bind(input.campaignId).first();
  if (!campaign) throw new HttpError(404, 'Campaign not found');
  if (campaign.status !== 'PUBLISHED') throw new HttpError(409, 'Campaign is not published');
  if (input.organizationId && input.organizationId !== campaign.organization_id) {
    throw new HttpError(403, 'Organization scope mismatch');
  }
  const donorSubject = typeof input.donorSubject === 'string' && SUBJECT_PATTERN.test(input.donorSubject)
    ? input.donorSubject
    : actor.subject;
  if (actor.subject !== actor.ownerSubject && actor.subject !== donorSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const providerRef = `sandbox-${(await sha256Hex(input.requestId)).slice(0, 24)}`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-donation.v1',
    campaign_id: campaign.id,
    donor_subject: donorSubject,
    amount_minor: input.amountMinor,
    currency: input.currency,
    status: 'PENDING',
    provider_ref: providerRef,
    live_payment_executed: false,
    prayer_charged: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-checkout.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `rosary-don-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-mcmd-${(await sha256Hex(`${input.requestId}\ncheckout`)).slice(0, 32)}`;
  const result = {
    donation_id: id,
    campaign_id: campaign.id,
    donor_subject: donorSubject,
    amount_minor: input.amountMinor,
    currency: input.currency,
    status: 'PENDING',
    provider_ref: providerRef,
    live_payment_executed: false,
    prayer_charged: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO rosary_memorial_donations(
        id,campaign_id,donor_subject,amount_minor,currency,status,provider_ref,
        live_payment_executed,prayer_charged,content_hash
      ) VALUES(?,?,?,?,?,'PENDING',?,0,0,?)`
    ).bind(id, campaign.id, donorSubject, input.amountMinor, input.currency, providerRef, contentHash),
    database.prepare(
      `INSERT INTO rosary_memorial_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'START_CHECKOUT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function confirmRosaryMemorialSandboxDonation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary memorial donations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.donationId !== 'string' || !ID_PATTERN.test(input.donationId)) invalid('Donation is invalid');
  const donation = await database.prepare(
    'SELECT id,campaign_id,status,provider_ref FROM rosary_memorial_donations WHERE id=?'
  ).bind(input.donationId).first();
  if (!donation) throw new HttpError(404, 'Donation not found');
  if (input.providerRef && input.providerRef !== donation.provider_ref) {
    throw new HttpError(409, 'Provider confirmation does not match');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-confirm.v1',
    donation_id: donation.id,
    status: 'CONFIRMED',
    live_payment_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-confirm-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (donation.status !== 'PENDING') throw new HttpError(409, 'Donation is not pending');
  const commandId = `rosary-mcmd-${(await sha256Hex(`${input.requestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    donation_id: donation.id,
    campaign_id: donation.campaign_id,
    status: 'CONFIRMED',
    live_payment_executed: false,
    prayer_charged: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_memorial_donations
       SET status='CONFIRMED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='PENDING'`
    ).bind(contentHash, donation.id),
    database.prepare(
      `INSERT INTO rosary_memorial_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CONFIRM_SANDBOX',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function requestRosaryMemorialRefundReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary memorial donations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.donationId !== 'string' || !ID_PATTERN.test(input.donationId)) invalid('Donation is invalid');
  const donation = await database.prepare(
    'SELECT id,campaign_id,status FROM rosary_memorial_donations WHERE id=?'
  ).bind(input.donationId).first();
  if (!donation) throw new HttpError(404, 'Donation not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-refund-review.v1',
    donation_id: donation.id,
    status: 'REFUND_REVIEW',
    live_refund_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-memorial-refund-review-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (donation.status !== 'CONFIRMED') throw new HttpError(409, 'Donation is not confirmed');
  const commandId = `rosary-mcmd-${(await sha256Hex(`${input.requestId}\nrefund`)).slice(0, 32)}`;
  const result = {
    donation_id: donation.id,
    campaign_id: donation.campaign_id,
    status: 'REFUND_REVIEW',
    live_refund_executed: false,
    automatic_refund: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_memorial_donations
       SET status='REFUND_REVIEW',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='CONFIRMED'`
    ).bind(contentHash, donation.id),
    database.prepare(
      `INSERT INTO rosary_memorial_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_REFUND_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getRosaryMemorialDonationStatus(database, donationId) {
  if (typeof donationId !== 'string' || !ID_PATTERN.test(donationId)) invalid('Donation is invalid');
  const row = await database.prepare(
    `SELECT id,campaign_id,amount_minor,currency,status,provider_ref,live_payment_executed,prayer_charged
     FROM rosary_memorial_donations WHERE id=?`
  ).bind(donationId).first();
  if (!row) throw new HttpError(404, 'Donation not found');
  return {
    donation_id: row.id,
    campaign_id: row.campaign_id,
    amount_minor: Number(row.amount_minor),
    currency: row.currency,
    status: row.status,
    provider_ref: row.provider_ref,
    live_payment_executed: false,
    prayer_charged: false
  };
}
