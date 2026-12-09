import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';
import {getStorefrontQuoteProof} from './storefront-quote-proof-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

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

export async function bindApprovedQuoteProofToCheckout(database, input, actor, context = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Quote-proof checkout binding is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.proofId !== 'string' || !ID_PATTERN.test(input.proofId)) invalid('Proof is invalid');
  if (typeof input?.checkoutContextId !== 'string' || !ID_PATTERN.test(input.checkoutContextId)) {
    invalid('Checkout context is invalid');
  }
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const proof = await getStorefrontQuoteProof(database, input.proofId, {now});
  if (!proof.checkout_allowed) {
    throw new HttpError(409, proof.status === 'EXPIRED'
      ? 'Expired quote proofs cannot bind to checkout'
      : 'Only approved unexpired quote proofs can bind to checkout');
  }
  const checkout = await database.prepare(
    `SELECT id,storefront_id,status,grand_total_cents
     FROM commerce_checkout_contexts WHERE id=?`
  ).bind(input.checkoutContextId).first();
  if (!checkout) throw new HttpError(404, 'Checkout context not found');
  if (checkout.storefront_id !== CATHOLIC_STOREFRONT_ID) {
    throw new HttpError(409, 'Quote-proof checkout binding is Catholic-storefront only');
  }
  if (checkout.status !== 'OPEN') throw new HttpError(409, 'Checkout context is not open');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.quote-proof-checkout-bind.v1',
    proof_id: proof.proof_id, checkout_context_id: checkout.id,
    status: 'BOUND', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.quote-proof-checkout-bind.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_quote_proof_checkout_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Quote-proof checkout bind retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const bindId = `qpcbind-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `qpcbcmd-${(await sha256Hex(`${input.requestId}\nbind`)).slice(0, 32)}`;
  const result = {
    bind_id: bindId,
    proof_id: proof.proof_id,
    checkout_context_id: checkout.id,
    status: 'BOUND',
    payment_executed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_quote_proof_checkout_binds(
        id,proof_id,checkout_context_id,storefront_id,status,content_hash
      ) VALUES(?,?,?,?,'BOUND',?)`
    ).bind(bindId, proof.proof_id, checkout.id, CATHOLIC_STOREFRONT_ID, contentHash),
    database.prepare(
      `INSERT INTO commerce_quote_proof_checkout_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'BIND_PROOF_CHECKOUT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
