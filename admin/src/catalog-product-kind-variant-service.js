import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const VARIANT_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/;
const VARIANT_KINDS = new Set(['REPRODUCTION_PRINT', 'STATUE_DEVOTIONAL', 'ROSARY', 'JEWELRY']);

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

function optionalLabel(value, label) {
  if (value == null) return null;
  if (typeof value !== 'string' || value.length < 1 || value.length > 80) invalid(`${label} is invalid`);
  return value;
}

export async function upsertCatalogProductKindVariant(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Product-kind variants are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!VARIANT_KINDS.has(input?.kindCode)) invalid('Product kind does not support variants');
  if (typeof input?.variantCode !== 'string' || !VARIANT_CODE_PATTERN.test(input.variantCode)) {
    invalid('Variant code is invalid');
  }
  if (typeof input?.label !== 'string' || input.label.length < 1 || input.label.length > 120) {
    invalid('Variant label is invalid');
  }
  if (typeof input?.skuDescriptor !== 'string' || input.skuDescriptor.length < 2 || input.skuDescriptor.length > 80) {
    invalid('SKU descriptor is invalid');
  }
  const sizeLabel = optionalLabel(input.sizeLabel, 'Size label');
  const materialLabel = optionalLabel(input.materialLabel, 'Material label');
  const enabled = input.enabled === false ? 0 : 1;
  const kind = await database.prepare(
    'SELECT kind_code,supports_variants,faith_scope FROM catalog_product_kinds WHERE kind_code=?'
  ).bind(input.kindCode).first();
  if (!kind || kind.supports_variants !== 1 || kind.faith_scope !== 'CATHOLIC') {
    throw new HttpError(409, 'Product kind does not support Catholic variants');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catalog-product-kind-variant.v1',
    kind_code: input.kindCode,
    variant_code: input.variantCode,
    label: input.label,
    size_label: sizeLabel,
    material_label: materialLabel,
    sku_descriptor: input.skuDescriptor,
    enabled,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catalog-product-kind-variant-upsert.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM catalog_product_kind_variant_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Product-kind variant retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const variantId = `pkvar-${(await sha256Hex(`${input.kindCode}\n${input.variantCode}`)).slice(0, 32)}`;
  const commandId = `pkvarcmd-${(await sha256Hex(`${input.requestId}\nupsert`)).slice(0, 32)}`;
  const result = {
    variant_id: variantId,
    kind_code: input.kindCode,
    variant_code: input.variantCode,
    label: input.label,
    size_label: sizeLabel,
    material_label: materialLabel,
    sku_descriptor: input.skuDescriptor,
    enabled: enabled === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO catalog_product_kind_variants(
        id,kind_code,variant_code,label,size_label,material_label,sku_descriptor,enabled,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?)
      ON CONFLICT(kind_code,variant_code) DO UPDATE SET
        label=excluded.label,
        size_label=excluded.size_label,
        material_label=excluded.material_label,
        sku_descriptor=excluded.sku_descriptor,
        enabled=excluded.enabled,
        content_hash=excluded.content_hash`
    ).bind(
      variantId, input.kindCode, input.variantCode, input.label, sizeLabel, materialLabel,
      input.skuDescriptor, enabled, contentHash
    ),
    database.prepare(
      `INSERT INTO catalog_product_kind_variant_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_KIND_VARIANT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getCatalogProductKindVariant(database, variantId) {
  if (!database?.prepare) throw new HttpError(503, 'Product-kind variants are temporarily unavailable');
  if (typeof variantId !== 'string' || !ID_PATTERN.test(variantId)) invalid('Variant is invalid');
  const row = await database.prepare(
    `SELECT id,kind_code,variant_code,label,size_label,material_label,sku_descriptor,enabled
     FROM catalog_product_kind_variants
     WHERE id=? AND enabled=1`
  ).bind(variantId).first();
  if (!row || !VARIANT_KINDS.has(row.kind_code)) throw new HttpError(404, 'Product-kind variant not found');
  return {
    variant_id: row.id,
    kind_code: row.kind_code,
    variant_code: row.variant_code,
    label: row.label,
    size_label: row.size_label,
    material_label: row.material_label,
    sku_descriptor: row.sku_descriptor,
    enabled: true,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false
  };
}

export async function listCatalogProductKindVariants(database, kindCode) {
  if (!database?.prepare) throw new HttpError(503, 'Product-kind variants are temporarily unavailable');
  if (!VARIANT_KINDS.has(kindCode)) invalid('Product kind does not support variants');
  const rows = await database.prepare(
    `SELECT id,kind_code,variant_code,label,size_label,material_label,sku_descriptor,enabled
     FROM catalog_product_kind_variants
     WHERE kind_code=? AND enabled=1
     ORDER BY label COLLATE NOCASE, variant_code`
  ).bind(kindCode).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kind_code: kindCode,
    items: (rows?.results || []).map((row) => ({
      variant_id: row.id,
      kind_code: row.kind_code,
      variant_code: row.variant_code,
      label: row.label,
      size_label: row.size_label,
      material_label: row.material_label,
      sku_descriptor: row.sku_descriptor,
      enabled: row.enabled === 1
    }))
  };
}
