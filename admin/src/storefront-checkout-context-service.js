import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;
const REGION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{1,15}$/;
const HASH_PATTERN = /^[0-9a-f]{64}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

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

function textField(value, label, {min, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_checkout_context_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Checkout-context retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function storefrontIdForKey(storefrontKey) {
  if (storefrontKey === 'CATHOLIC_CHRISTIAN') return CATHOLIC_STOREFRONT_ID;
  if (storefrontKey === 'HEBREW_JEWISH') return HEBREW_STOREFRONT_ID;
  invalid('Storefront key is invalid');
}

export async function upsertCheckoutShippingOption(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Checkout shipping is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(503, 'Storefront commerce is not available', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
  }
  if (typeof input?.optionCode !== 'string' || !CODE_PATTERN.test(input.optionCode)) invalid('Option code is invalid');
  const label = textField(input.label, 'Shipping label', {min: 1, max: 120});
  const amountCents = Number(input.amountCents);
  if (!Number.isInteger(amountCents) || amountCents < 0 || amountCents > 100_000_000) invalid('Amount cents are invalid');
  const storefrontId = storefrontIdForKey(input.storefrontKey);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-shipping-option.v1',
    storefront_key: input.storefrontKey, option_code: input.optionCode, label, amount_cents: amountCents
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-shipping-option-upsert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const optionId = `cshipopt-${(await sha256Hex(`${storefrontId}\n${input.optionCode}`)).slice(0, 28)}`;
  const commandId = `cctxcmd-${(await sha256Hex(`${input.requestId}\nship`)).slice(0, 32)}`;
  const result = {
    shipping_option_id: optionId,
    storefront_key: input.storefrontKey,
    option_code: input.optionCode,
    label,
    amount_cents: amountCents,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_checkout_shipping_options(
        id,storefront_id,option_code,label,amount_cents,enabled,content_hash
      ) VALUES(?,?,?,?,?,1,?)
      ON CONFLICT(storefront_id,option_code) DO UPDATE SET
        label=excluded.label, amount_cents=excluded.amount_cents, content_hash=excluded.content_hash, enabled=1`
    ).bind(optionId, storefrontId, input.optionCode, label, amountCents, contentHash),
    database.prepare(
      `INSERT INTO commerce_checkout_context_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_SHIPPING_OPTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function upsertCheckoutTaxProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Checkout tax is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(503, 'Storefront commerce is not available', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
  }
  if (typeof input?.regionCode !== 'string' || !REGION_PATTERN.test(input.regionCode)) invalid('Region code is invalid');
  const rateBps = Number(input.rateBps);
  if (!Number.isInteger(rateBps) || rateBps < 0 || rateBps > 100_000) invalid('Rate bps is invalid');
  const storefrontId = storefrontIdForKey(input.storefrontKey);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-tax-profile.v1',
    storefront_key: input.storefrontKey, region_code: input.regionCode, rate_bps: rateBps
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-tax-profile-upsert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const profileId = `ctax-${(await sha256Hex(`${storefrontId}\n${input.regionCode}`)).slice(0, 32)}`;
  const commandId = `cctxcmd-${(await sha256Hex(`${input.requestId}\ntax`)).slice(0, 32)}`;
  const result = {
    tax_profile_id: profileId,
    storefront_key: input.storefrontKey,
    region_code: input.regionCode,
    rate_bps: rateBps,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_checkout_tax_profiles(
        id,storefront_id,region_code,rate_bps,enabled,content_hash
      ) VALUES(?,?,?,?,1,?)
      ON CONFLICT(storefront_id,region_code) DO UPDATE SET
        rate_bps=excluded.rate_bps, content_hash=excluded.content_hash, enabled=1`
    ).bind(profileId, storefrontId, input.regionCode, rateBps, contentHash),
    database.prepare(
      `INSERT INTO commerce_checkout_context_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_TAX_PROFILE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function buildCheckoutContext(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Checkout context is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(503, 'Storefront commerce is not available', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
  }
  if (typeof input?.cartCapabilityDigest !== 'string' || !HASH_PATTERN.test(input.cartCapabilityDigest)) {
    invalid('Cart capability digest is invalid');
  }
  if (typeof input?.shippingOptionId !== 'string' || !ID_PATTERN.test(input.shippingOptionId)) invalid('Shipping option is invalid');
  if (typeof input?.taxProfileId !== 'string' || !ID_PATTERN.test(input.taxProfileId)) invalid('Tax profile is invalid');
  const merchandiseCents = Number(input.merchandiseCents);
  if (!Number.isInteger(merchandiseCents) || merchandiseCents < 0 || merchandiseCents > 100_000_000) {
    invalid('Merchandise cents are invalid');
  }
  const storefrontId = CATHOLIC_STOREFRONT_ID;
  const shipping = await database.prepare(
    'SELECT id,amount_cents,enabled,storefront_id FROM commerce_checkout_shipping_options WHERE id=?'
  ).bind(input.shippingOptionId).first();
  if (!shipping || shipping.storefront_id !== storefrontId || shipping.enabled !== 1) {
    throw new HttpError(404, 'Shipping option not found');
  }
  const tax = await database.prepare(
    'SELECT id,rate_bps,enabled,storefront_id FROM commerce_checkout_tax_profiles WHERE id=?'
  ).bind(input.taxProfileId).first();
  if (!tax || tax.storefront_id !== storefrontId || tax.enabled !== 1) {
    throw new HttpError(404, 'Tax profile not found');
  }
  const shippingCents = shipping.amount_cents;
  const taxCents = Math.floor((merchandiseCents * tax.rate_bps) / 10_000);
  const grandTotalCents = merchandiseCents + shippingCents + taxCents;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-context.v1',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    cart_capability_digest: input.cartCapabilityDigest,
    shipping_option_id: shipping.id, tax_profile_id: tax.id,
    merchandise_cents: merchandiseCents, shipping_cents: shippingCents,
    tax_cents: taxCents, grand_total_cents: grandTotalCents, status: 'OPEN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.checkout-context-build.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const contextId = `cctx-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cctxcmd-${(await sha256Hex(`${input.requestId}\nbuild`)).slice(0, 32)}`;
  const result = {
    checkout_context_id: contextId,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    cart_capability_digest: input.cartCapabilityDigest,
    merchandise_cents: merchandiseCents,
    shipping_cents: shippingCents,
    tax_cents: taxCents,
    grand_total_cents: grandTotalCents,
    status: 'OPEN',
    monetary_execution_allowed: true,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_checkout_contexts(
        id,storefront_id,cart_capability_digest,shipping_option_id,tax_profile_id,
        merchandise_cents,shipping_cents,tax_cents,grand_total_cents,status,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'OPEN',?)`
    ).bind(
      contextId, storefrontId, input.cartCapabilityDigest, shipping.id, tax.id,
      merchandiseCents, shippingCents, taxCents, grandTotalCents, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_checkout_context_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'BUILD_CHECKOUT_CONTEXT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCartSwitchAssertions(database) {
  if (!database?.prepare) throw new HttpError(503, 'Cart switch assertion is temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,result_json,created_at
     FROM commerce_checkout_context_commands
     WHERE action='ASSERT_CART_SWITCH'
     ORDER BY created_at DESC, id`
  ).all();
  return {
    items: (rows?.results || []).map((row) => {
      const stored = JSON.parse(row.result_json);
      return {
        command_id: row.id,
        from_storefront_key: stored.from_storefront_key,
        to_storefront_key: stored.to_storefront_key,
        other_cart_preserved: true,
        merge_performed: false,
        discard_performed: false,
        created_at: Number(row.created_at)
      };
    })
  };
}

export async function assertCartSwitchPreservation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Cart switch assertion is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.fromStorefrontKey !== 'string' || typeof input?.toStorefrontKey !== 'string') {
    invalid('Storefront keys are invalid');
  }
  if (input.fromStorefrontKey === input.toStorefrontKey) invalid('Switch requires distinct storefronts');
  if (![input.fromStorefrontKey, input.toStorefrontKey].every((key) => key === 'CATHOLIC_CHRISTIAN' || key === 'HEBREW_JEWISH')) {
    invalid('Storefront keys are invalid');
  }
  if (input.mergeRequested === true) throw new HttpError(409, 'Cart merge across storefronts is not allowed');
  if (input.discardOtherCart === true) throw new HttpError(409, 'Discarding the other storefront cart is not allowed');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-switch-preservation.v1',
    from_storefront_key: input.fromStorefrontKey,
    to_storefront_key: input.toStorefrontKey,
    merge_requested: false, discard_other_cart: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-switch-preservation-assert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `cctxcmd-${(await sha256Hex(`${input.requestId}\nswitch`)).slice(0, 32)}`;
  const result = {
    from_storefront_key: input.fromStorefrontKey,
    to_storefront_key: input.toStorefrontKey,
    other_cart_preserved: true,
    merge_performed: false,
    discard_performed: false,
    notice: 'Switching storefronts preserves the other cart and never merges it.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_checkout_context_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSERT_CART_SWITCH',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCheckoutContexts(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Checkout context is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,cart_capability_digest,shipping_option_id,tax_profile_id,
            merchandise_cents,shipping_cents,tax_cents,grand_total_cents,status
     FROM commerce_checkout_contexts
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      checkout_context_id: row.id,
      cart_capability_digest: row.cart_capability_digest,
      shipping_option_id: row.shipping_option_id,
      tax_profile_id: row.tax_profile_id,
      merchandise_cents: Number(row.merchandise_cents),
      shipping_cents: Number(row.shipping_cents),
      tax_cents: Number(row.tax_cents),
      grand_total_cents: Number(row.grand_total_cents),
      status: row.status,
      payment_executed: false
    }))
  };
}
