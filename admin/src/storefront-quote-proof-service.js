import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const OBJECT_KEY = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,239}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const PROOF_KINDS = new Set([
  'CUSTOM_ARTWORK', 'PERSONALIZED_GIFT', 'APPAREL', 'ENGRAVING', 'MEMORIAL_MARKER'
]);

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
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
    'SELECT request_hash,result_json FROM commerce_quote_proof_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Quote-proof retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function configurationJson(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('Configuration is invalid');
  const json = JSON.stringify(value);
  if (json.length < 2 || json.length > 8000) invalid('Configuration is invalid');
  return json;
}

export async function submitStorefrontQuoteProof(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Quote proofs are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) invalid('Membership is invalid');
  if (!PROOF_KINDS.has(input.proofKind)) invalid('Proof kind is invalid');
  if (input.proofKind === 'MEMORIAL_MARKER' && input.cemeteryRestrictionAck !== true && input.cemeteryRestrictionAck !== 1) {
    invalid('Cemetery restriction acknowledgment is required');
  }
  const membership = await database.prepare(
    'SELECT id,storefront_id,publication_state FROM catalog_memberships WHERE id=?'
  ).bind(input.membershipId).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  if (membership.storefront_id !== CATHOLIC_STOREFRONT_ID) throw new HttpError(409, 'Quote proofs are Catholic-storefront only');
  if (membership.publication_state !== 'PUBLISHED') throw new HttpError(409, 'Membership is not published');
  const configuration = configurationJson(input.configuration);
  let personalizationText = null;
  if (input.personalizationText != null && input.personalizationText !== '') {
    personalizationText = textField(input.personalizationText, 'Personalization text', {min: 1, max: 240});
  }
  if ((input.proofKind === 'PERSONALIZED_GIFT' || input.proofKind === 'ENGRAVING') && !personalizationText) {
    invalid('Personalization text is required');
  }
  let attachmentObjectKey = null;
  if (input.attachmentObjectKey != null && input.attachmentObjectKey !== '') {
    if (typeof input.attachmentObjectKey !== 'string' || !OBJECT_KEY.test(input.attachmentObjectKey)) {
      invalid('Attachment object key is invalid');
    }
    attachmentObjectKey = input.attachmentObjectKey;
  }
  const cemeteryAck = input.proofKind === 'MEMORIAL_MARKER' ? 1 : 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof.v1',
    membership_id: membership.id, proof_kind: input.proofKind, status: 'SUBMITTED',
    configuration, personalization_text: personalizationText, attachment_object_key: attachmentObjectKey,
    cemetery_restriction_ack: cemeteryAck === 1, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof-submit.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const proofId = `qproof-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `qpcmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    proof_id: proofId, membership_id: membership.id, proof_kind: input.proofKind,
    status: 'SUBMITTED', cemetery_restriction_ack: cemeteryAck === 1,
    checkout_allowed: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_quote_proofs(
        id,storefront_id,membership_id,proof_kind,status,configuration_json,personalization_text,
        attachment_object_key,priced_cents,lead_time_days,cemetery_restriction_ack,expires_at,content_hash
      ) VALUES(?,?,?,?,'SUBMITTED',?,?,?,NULL,NULL,?,NULL,?)`
    ).bind(
      proofId, CATHOLIC_STOREFRONT_ID, membership.id, input.proofKind, configuration,
      personalizationText, attachmentObjectKey, cemeteryAck, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_quote_proof_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_PROOF',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function priceStorefrontQuoteProof(database, input, actor, context = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Quote proofs are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.proofId !== 'string' || !ID_PATTERN.test(input.proofId)) invalid('Proof is invalid');
  const pricedCents = Number(input.pricedCents);
  const leadTimeDays = Number(input.leadTimeDays);
  if (!Number.isInteger(pricedCents) || pricedCents < 0 || pricedCents > 100_000_000) invalid('Priced cents is invalid');
  if (!Number.isInteger(leadTimeDays) || leadTimeDays < 0 || leadTimeDays > 365) invalid('Lead time is invalid');
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const expiresAt = now + (7 * 24 * 60 * 60);
  const proof = await database.prepare(
    'SELECT id,status FROM commerce_quote_proofs WHERE id=?'
  ).bind(input.proofId).first();
  if (!proof) throw new HttpError(404, 'Proof not found');
  if (proof.status !== 'SUBMITTED' && proof.status !== 'PRICED') throw new HttpError(409, 'Proof cannot be priced from its current status');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof-price.v1',
    proof_id: proof.id, priced_cents: pricedCents, lead_time_days: leadTimeDays,
    expires_at: expiresAt, status: 'PRICED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof-price.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `qpcmd-${(await sha256Hex(`${input.requestId}\nprice`)).slice(0, 32)}`;
  const result = {
    proof_id: proof.id, status: 'PRICED', priced_cents: pricedCents, lead_time_days: leadTimeDays,
    expires_at: expiresAt, checkout_allowed: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_quote_proofs
       SET status='PRICED', priced_cents=?, lead_time_days=?, expires_at=?, content_hash=?
       WHERE id=?`
    ).bind(pricedCents, leadTimeDays, expiresAt, contentHash, proof.id),
    database.prepare(
      `INSERT INTO commerce_quote_proof_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PRICE_PROOF',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function approveStorefrontQuoteProof(database, input, actor, context = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Quote proofs are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.proofId !== 'string' || !ID_PATTERN.test(input.proofId)) invalid('Proof is invalid');
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const proof = await database.prepare(
    'SELECT id,status,expires_at,priced_cents,lead_time_days FROM commerce_quote_proofs WHERE id=?'
  ).bind(input.proofId).first();
  if (!proof) throw new HttpError(404, 'Proof not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof-approve.v1',
    proof_id: proof.id, status: 'APPROVED', priced_cents: proof.priced_cents,
    lead_time_days: proof.lead_time_days, expires_at: proof.expires_at, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-quote-proof-approve.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (proof.status !== 'PRICED') throw new HttpError(409, 'Only priced proofs can be approved');
  if (!Number.isInteger(proof.expires_at) || proof.expires_at < now) throw new HttpError(409, 'Proof has expired');
  const commandId = `qpcmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    proof_id: proof.id, status: 'APPROVED', priced_cents: proof.priced_cents,
    lead_time_days: proof.lead_time_days, expires_at: proof.expires_at,
    checkout_allowed: true, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_quote_proofs SET status='APPROVED', content_hash=? WHERE id=?`
    ).bind(contentHash, proof.id),
    database.prepare(
      `INSERT INTO commerce_quote_proof_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_PROOF',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listStorefrontQuoteProofs(database) {
  if (!database?.prepare) throw new HttpError(503, 'Quote proofs are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,membership_id,proof_kind,status,cemetery_restriction_ack
     FROM commerce_quote_proofs
     WHERE storefront_id=?
     ORDER BY created_at DESC, id`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: (rows?.results || []).map((row) => ({
      proof_id: row.id,
      membership_id: row.membership_id,
      proof_kind: row.proof_kind,
      status: row.status,
      cemetery_restriction_ack: row.cemetery_restriction_ack === 1,
      checkout_allowed: false,
      faith_scope: 'CATHOLIC'
    }))
  };
}

export async function getStorefrontQuoteProof(database, proofId, context = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Quote proofs are temporarily unavailable');
  if (typeof proofId !== 'string' || !ID_PATTERN.test(proofId)) invalid('Proof is invalid');
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const proof = await database.prepare(
    `SELECT id,membership_id,proof_kind,status,personalization_text,priced_cents,lead_time_days,
            cemetery_restriction_ack,expires_at,content_hash
     FROM commerce_quote_proofs WHERE id=?`
  ).bind(proofId).first();
  if (!proof) throw new HttpError(404, 'Proof not found');
  const expired = Number.isInteger(proof.expires_at) && proof.expires_at < now
    && (proof.status === 'PRICED' || proof.status === 'APPROVED');
  const status = expired ? 'EXPIRED' : proof.status;
  return {
    proof_id: proof.id,
    membership_id: proof.membership_id,
    proof_kind: proof.proof_kind,
    status,
    priced_cents: proof.priced_cents,
    lead_time_days: proof.lead_time_days,
    expires_at: proof.expires_at,
    cemetery_restriction_ack: proof.cemetery_restriction_ack === 1,
    checkout_allowed: status === 'APPROVED' && Number.isInteger(proof.expires_at) && proof.expires_at >= now,
    faith_scope: 'CATHOLIC'
  };
}
