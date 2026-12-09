import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';
import {exactExecutableCommerceStorefront} from './storefront-commerce-authority.js';
import {
  deriveStorefrontGuestCartOperationIdentity,
  readStorefrontCartQuoteSnapshot
} from './storefront-cart-service.js';
import {
  assertStorefrontQuoteOrderIntegrity,
  createStorefrontQuote,
  readPersistedStorefrontCartQuoteSource,
  replayStorefrontQuote
} from './commerce.js';

const QUOTE_FIELDS = new Set(['cartId','expectedVersion','idempotencyKey','deliveryAddress','shippingServiceId']);
const PREPARE_FIELDS = new Set(['quoteId','idempotencyKey']);
const CONTEXT_FIELDS = new Set(['now']);
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/;

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function invalid(message) { throw new HttpError(400,message); }

function exactObject(value, fields, label) {
  if (!isObject(value)) invalid(`${label} is invalid`);
  for (const key of Object.keys(value)) if (!fields.has(key)) invalid(`${label} field ${key} is not allowed`);
  return value;
}

function identifier(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function idempotencyKey(value) {
  if (typeof value !== 'string' || !KEY_PATTERN.test(value)) invalid('Idempotency key is invalid');
  return value;
}

function trustedContext(value) {
  exactObject(value,CONTEXT_FIELDS,'Cart commerce context');
  if (!Number.isSafeInteger(value.now) || value.now < 0) invalid('Trusted time is invalid');
  return {now:value.now};
}

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key,stableValue(value[key])]));
}

async function digest(value) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500,'Cart commerce hashing is unavailable');
  const bytes = new TextEncoder().encode(JSON.stringify(stableValue(value)));
  const result = await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(result)].map((byte) => byte.toString(16).padStart(2,'0')).join('');
}

function quoteInput(value) {
  exactObject(value,QUOTE_FIELDS,'Cart quote request');
  const result = {
    cartId: identifier(value.cartId,'Cart id'),
    expectedVersion: value.expectedVersion,
    idempotencyKey: idempotencyKey(value.idempotencyKey),
    deliveryAddress: value.deliveryAddress ?? null,
    shippingServiceId: value.shippingServiceId ?? null
  };
  if (!Number.isSafeInteger(result.expectedVersion) || result.expectedVersion < 1) invalid('Expected version is invalid');
  if (result.shippingServiceId != null && (
    typeof result.shippingServiceId!=='string' || !result.shippingServiceId.trim() || result.shippingServiceId.length>80
  )) invalid('Shipping service is invalid');
  return result;
}

function prepareInput(value) {
  exactObject(value,PREPARE_FIELDS,'Order preparation request');
  return {quoteId:identifier(value.quoteId,'Quote id'),idempotencyKey:idempotencyKey(value.idempotencyKey)};
}

function persistedQuoteInput(input, snapshot, derivedKey) {
  const value = {
    items: snapshot.lines.map((line) => ({
      artwork_id:line.stable_id,
      configuration_id:line.configuration_id,
      quantity:line.quantity
    })),
    idempotency_key:derivedKey
  };
  if (input.deliveryAddress != null) value.delivery_address=input.deliveryAddress;
  if (input.shippingServiceId != null) value.shipping_service_id=input.shippingServiceId;
  return value;
}

function sourceLines(snapshot) {
  const identities = new Set();
  return snapshot.lines.map((line,lineNumber) => {
    const identity=`${line.stable_id}\u0000${line.configuration_id}`;
    if (identities.has(identity)) throw new HttpError(409,'Cart lines cannot be quoted without review',{code:'STOREFRONT_OFFER_CHANGED'});
    identities.add(identity);
    return {
      lineNumber,
      cartLineId:line.line_id,
      cartLineLastCommandId:line.last_command_id,
      cartLineUpdatedVersion:line.updated_version,
      sourceQuantity:line.quantity,
      offer:{
        artwork_id:line.artwork_id,
        stable_id:line.stable_id,
        membership_id:line.membership_id,
        membership_content_version:line.membership_content_version,
        membership_content_hash:line.membership_content_hash,
        artwork_revision_id:line.artwork_revision_id,
        artwork_revision_hash:line.artwork_revision_hash,
        configuration_id:line.configuration_id,
        quantity:line.quantity
      }
    };
  });
}

function sourceEvidence(source) {
  return {
    format:'nyahsark-server-cart-quote-source-v1',
    storefront_id:source.storefrontId,
    cart_id:source.cartId,
    cart_version:source.cartVersion,
    cart_last_command_id:source.cartLastCommandId,
    cart_snapshot_hash:source.cartSnapshotHash,
    idempotency_scope_hash:source.idempotencyScopeHash,
    idempotency_key_hash:source.idempotencyKeyHash,
    intent_hash:source.intentHash,
    request_hash:source.requestHash,
    created_at:source.createdAt,
    lines:source.lines
  };
}

function commerceSourceRequestFacts(source) {
  return {
    storefrontId:source.storefrontId,cartId:source.cartId,cartVersion:source.cartVersion,
    cartLastCommandId:source.cartLastCommandId,cartSnapshotHash:source.cartSnapshotHash,
    idempotencyScopeHash:source.idempotencyScopeHash,idempotencyKeyHash:source.idempotencyKeyHash,
    intentHash:source.intentHash,lines:source.lines
  };
}

export async function createStorefrontCartQuote(
  database, storefrontKey, guestCapability, rawInput, env = {}, rawContext = {}
) {
  const storefrontId=exactExecutableCommerceStorefront(storefrontKey);
  const input=quoteInput(rawInput);
  const context=trustedContext(rawContext);
  const identity=await deriveStorefrontGuestCartOperationIdentity(
    storefrontKey,guestCapability,'CREATE_QUOTE',input.idempotencyKey
  );
  const cartKeyHash=await digest({
    format:'nyahsark-cart-quote-key-v1',storefront_key:storefrontKey,owner_hash:identity.owner_hash,
    cart_id:input.cartId,operation:'CREATE_QUOTE',operation_key_hash:identity.operation_key_hash
  });
  const derivedKey=`cartq-${cartKeyHash}`;
  const intentHash=await digest({
    format:'nyahsark-cart-quote-intent-v1',storefront_key:storefrontKey,cart_id:input.cartId,
    expected_version:input.expectedVersion,delivery_address:input.deliveryAddress,
    shipping_service_id:input.shippingServiceId
  });
  const existing=await database.prepare(`SELECT quote_id,cart_version,intent_hash,request_hash
    FROM commerce_server_cart_quote_sources
    WHERE storefront_id=? AND cart_id=? AND idempotency_scope_hash=? AND idempotency_key_hash=?`).bind(
    storefrontId,input.cartId,identity.owner_hash,cartKeyHash
  ).first();
  if (existing) {
    if (Number(existing.cart_version)!==input.expectedVersion || existing.intent_hash!==intentHash) {
      throw new HttpError(409,'Idempotency key was reused with different data');
    }
    const source=await readPersistedStorefrontCartQuoteSource(database,existing.quote_id);
    const quote=await replayStorefrontQuote(database,storefrontKey,derivedKey,source.requestHash,existing.quote_id,context);
    return {quote,cart:{cart_id:source.cartId,version:source.cartVersion,snapshot_hash:source.cartSnapshotHash},idempotent:true};
  }
  const snapshot=await readStorefrontCartQuoteSnapshot(
    database,storefrontKey,guestCapability,input.cartId,input.expectedVersion,context
  );
  if (!snapshot.lines.length) throw new HttpError(409,'Cart is empty');
  const lines=sourceLines(snapshot);
  const source={
    storefrontId,cartId:snapshot.cart_id,cartVersion:snapshot.version,
    cartLastCommandId:snapshot.last_command_id,cartSnapshotHash:snapshot.snapshot_hash,
    idempotencyScopeHash:identity.owner_hash,idempotencyKeyHash:cartKeyHash,intentHash,
    createdAt:context.now,lines
  };
  const commerceInput=persistedQuoteInput(input,snapshot,derivedKey);
  source.requestHash=await digest({input:commerceInput,cart_quote_source:commerceSourceRequestFacts(source)});
  source.evidenceHash=await digest(sourceEvidence(source));
  const quoteDisposition={idempotent:false};
  const quote=await createStorefrontQuote(
    database,storefrontKey,commerceInput,env,{...context,cartQuoteSource:source,quoteDisposition}
  );
  return {
    quote,cart:{cart_id:snapshot.cart_id,version:snapshot.version,snapshot_hash:snapshot.snapshot_hash},
    idempotent:quoteDisposition.idempotent===true
  };
}

function orderEvent(row,idempotent) {
  return {
    command_id:row.command_id,storefront_key:'CATHOLIC_CHRISTIAN',operation:row.operation,
    quote_id:row.quote_id,result:row.result,prepared_at:Number(row.created_at),
    quote_source_evidence_hash:row.quote_source_evidence_hash,
    order_created:false,reservation_created:false,payment_attempt_created:false,provider_called:false,
    idempotent
  };
}

async function existingOrderEvent(database,storefrontId,quoteId,scopeHash,keyHash,requestHash,expected) {
  const row=await database.prepare(`SELECT command.id AS expected_command_id,
      command.storefront_id AS expected_storefront_id,command.operation AS expected_operation,
      command.quote_id AS expected_quote_id,command.quote_binding_id AS expected_binding_id,
      command.quote_origin_evidence_hash AS expected_origin_hash,
      command.quote_source_evidence_hash AS expected_source_hash,
      command.occurred_at AS expected_created_at,command.request_hash,event.*
    FROM commerce_storefront_order_operation_commands command
    LEFT JOIN commerce_storefront_order_operation_events event ON event.command_id=command.id
    WHERE command.storefront_id=? AND command.operation='PREPARE_ORDER' AND command.quote_id=?
     AND command.idempotency_scope_hash=? AND command.idempotency_key_hash=?`).bind(
    storefrontId,quoteId,scopeHash,keyHash
  ).first();
  if (!row) return null;
  if (row.request_hash!==requestHash) throw new HttpError(409,'Order preparation idempotency key is already in use');
  if (!row.command_id || row.command_id!==row.expected_command_id || row.result!=='PREPARED' ||
    row.storefront_id!==row.expected_storefront_id || row.operation!==row.expected_operation ||
    row.quote_id!==row.expected_quote_id || row.quote_source_evidence_hash!==row.expected_source_hash ||
    Number(row.created_at)!==Number(row.expected_created_at) || row.expected_binding_id!==expected.bindingId ||
    row.expected_origin_hash!==expected.originHash || row.expected_source_hash!==expected.sourceHash) {
    throw new HttpError(503,'Order preparation is incomplete');
  }
  return row;
}

export async function prepareStorefrontCartOrder(
  database, storefrontKey, guestCapability, rawInput, rawContext = {}
) {
  const storefrontId=exactExecutableCommerceStorefront(storefrontKey);
  const input=prepareInput(rawInput);
  const context=trustedContext(rawContext);
  const identity=await deriveStorefrontGuestCartOperationIdentity(
    storefrontKey,guestCapability,'PREPARE_ORDER',input.idempotencyKey
  );
  const ownedSource=await database.prepare(`SELECT quote_id FROM commerce_server_cart_quote_sources
    WHERE quote_id=? AND storefront_id=? AND idempotency_scope_hash=?`).bind(
    input.quoteId,storefrontId,identity.owner_hash
  ).first();
  if (!ownedSource) {
    throw new HttpError(404,'Quote not found');
  }
  const source=await readPersistedStorefrontCartQuoteSource(database,input.quoteId);
  const quoteOrigin=await database.prepare(`SELECT context.id AS binding_id,seal.evidence_hash
    FROM commerce_context_bindings context
    JOIN commerce_resource_origin_seals seal ON seal.binding_id=context.id
     AND seal.resource_type='quote' AND seal.resource_id=context.resource_id
    WHERE context.resource_type='quote' AND context.resource_id=? AND context.storefront_id=?`).bind(
    input.quoteId,storefrontId
  ).first();
  if (!quoteOrigin) throw new HttpError(409,'Quote origin is unavailable');
  const keyHash=await digest({
    format:'nyahsark-prepare-order-key-v1',storefront_key:storefrontKey,owner_hash:identity.owner_hash,
    quote_id:input.quoteId,operation:'PREPARE_ORDER',operation_key_hash:identity.operation_key_hash
  });
  const requestHash=await digest({
    format:'nyahsark-prepare-order-request-v1',storefront_key:storefrontKey,quote_id:input.quoteId,
    quote_binding_id:quoteOrigin.binding_id,quote_origin_evidence_hash:quoteOrigin.evidence_hash,
    quote_source_evidence_hash:source.evidenceHash
  });
  const expected={bindingId:quoteOrigin.binding_id,originHash:quoteOrigin.evidence_hash,sourceHash:source.evidenceHash};
  const prior=await existingOrderEvent(
    database,storefrontId,input.quoteId,identity.owner_hash,keyHash,requestHash,expected
  );
  if (prior) return orderEvent(prior,true);
  await assertStorefrontQuoteOrderIntegrity(database,storefrontKey,input.quoteId,context);
  const commandId=`ordprep-${(await digest({storefrontId,quoteId:input.quoteId,scope:identity.owner_hash,keyHash})).slice(0,64)}`;
  try {
    await database.prepare(`INSERT INTO commerce_storefront_order_operation_commands(
      id,storefront_id,operation,quote_id,quote_binding_id,quote_origin_evidence_hash,
      quote_source_evidence_hash,idempotency_scope_hash,idempotency_key_hash,request_hash,occurred_at
    ) VALUES(?,?,'PREPARE_ORDER',?,?,?,?,?,?,?,?)`).bind(
      commandId,storefrontId,input.quoteId,quoteOrigin.binding_id,quoteOrigin.evidence_hash,
      source.evidenceHash,identity.owner_hash,keyHash,requestHash,context.now
    ).run();
  } catch (error) {
    const recovered=await existingOrderEvent(
      database,storefrontId,input.quoteId,identity.owner_hash,keyHash,requestHash,expected
    );
    if (recovered) return orderEvent(recovered,true);
    if (String(error).includes('STOREFRONT_ORDER_OPERATION_CONTEXT')) {
      throw new HttpError(409,'Quote is not eligible for order preparation');
    }
    throw error;
  }
  const event=await existingOrderEvent(
    database,storefrontId,input.quoteId,identity.owner_hash,keyHash,requestHash,expected
  );
  if (!event) throw new HttpError(503,'Order preparation is incomplete');
  return orderEvent(event,false);
}

export async function getStorefrontOrderPreparation(
  database, storefrontKey, guestCapability, quoteId
) {
  const storefrontId=exactExecutableCommerceStorefront(storefrontKey);
  if (typeof quoteId !== 'string' || !ID_PATTERN.test(quoteId)) invalid('Quote is invalid');
  const identity=await deriveStorefrontGuestCartOperationIdentity(
    storefrontKey,guestCapability,'PREPARE_ORDER','lookup-order-preparation-read-v1'
  );
  const ownedSource=await database.prepare(`SELECT quote_id FROM commerce_server_cart_quote_sources
    WHERE quote_id=? AND storefront_id=? AND idempotency_scope_hash=?`).bind(
    quoteId,storefrontId,identity.owner_hash
  ).first();
  if (!ownedSource) throw new HttpError(404,'Quote not found');
  const row=await database.prepare(`SELECT command.id AS command_id,command.storefront_id,command.operation,
      command.quote_id,command.quote_binding_id,command.quote_origin_evidence_hash,
      command.quote_source_evidence_hash,event.result,event.created_at,event.quote_source_evidence_hash AS event_source_hash
    FROM commerce_storefront_order_operation_commands command
    JOIN commerce_storefront_order_operation_events event ON event.command_id=command.id
    WHERE command.storefront_id=? AND command.operation='PREPARE_ORDER' AND command.quote_id=?
      AND command.idempotency_scope_hash=?
    ORDER BY command.occurred_at DESC, command.id DESC
    LIMIT 1`).bind(storefrontId,quoteId,identity.owner_hash).first();
  if (!row || row.result!=='PREPARED' || row.quote_source_evidence_hash!==row.event_source_hash) {
    throw new HttpError(404,'Order preparation not found');
  }
  return {
    command_id:row.command_id,
    storefront_key:'CATHOLIC_CHRISTIAN',
    operation:row.operation,
    quote_id:row.quote_id,
    result:row.result,
    prepared_at:Number(row.created_at),
    quote_binding_id:row.quote_binding_id,
    quote_origin_evidence_hash:row.quote_origin_evidence_hash,
    quote_source_evidence_hash:row.quote_source_evidence_hash,
    order_created:false,
    reservation_created:false,
    payment_attempt_created:false,
    provider_called:false,
    executable:false
  };
}

/**
 * Provider-free exact-store order-operation boundary.
 * Capability-owned PREPARED evidence may be read, but execution is always refused:
 * no order, reservation, payment attempt, checkout URL, or provider call.
 */
export async function refuseStorefrontOrderExecutionFromPrepared(
  database, storefrontKey, guestCapability, quoteId
) {
  const preparation = await getStorefrontOrderPreparation(
    database, storefrontKey, guestCapability, quoteId
  );
  throw new HttpError(409, 'Order execution from PREPARED is refused by the local provider-free boundary', {
    code: 'ORDER_EXECUTION_FROM_PREPARED_REFUSED',
    preparation: {
      command_id: preparation.command_id,
      quote_id: preparation.quote_id,
      result: preparation.result,
      executable: false,
      order_created: false,
      reservation_created: false,
      payment_attempt_created: false,
      provider_called: false
    }
  });
}
