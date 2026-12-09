import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const rows = async (statement) => (await statement.all()).results || [];
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const parseObject = (value) => {
  try {
    const parsed = JSON.parse(value);
    return isObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableValue(value[key])]));
}

const canonical = (value) => JSON.stringify(stableValue(value));
const hex = (buffer) => [...new Uint8Array(buffer)].map((value) => value.toString(16).padStart(2, '0')).join('');
async function hash(value) {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(value))));
}

async function deterministicId(prefix, value) {
  const digest = await hash(value);
  return `${prefix}-${digest.slice(0, 56)}`;
}

function validSnapshot(snapshot, line) {
  return isObject(snapshot) &&
    typeof snapshot.membership_id === 'string' && snapshot.membership_id.length > 0 &&
    Number.isSafeInteger(snapshot.membership_content_version) && snapshot.membership_content_version >= 1 &&
    typeof snapshot.membership_content_hash === 'string' && snapshot.membership_content_hash.length === 64 &&
    typeof snapshot.revision_id === 'string' && snapshot.revision_id === line.revision_id &&
    typeof snapshot.content_hash === 'string' && snapshot.content_hash.length >= 16 && snapshot.content_hash.length <= 128 &&
    typeof snapshot.configuration_id === 'string' && snapshot.configuration_id === line.configuration_id;
}

function sameOrigin(origin, expected) {
  return origin.quote_id === expected.quote_id &&
    Number(origin.line_number) === expected.line_number &&
    origin.membership_id === expected.membership_id &&
    Number(origin.membership_content_version) === expected.membership_content_version &&
    origin.membership_content_hash === expected.membership_content_hash &&
    origin.artwork_revision_id === expected.artwork_revision_id &&
    origin.artwork_revision_hash === expected.artwork_revision_hash;
}

function sameOrderOrigin(origin, expected) {
  return origin.order_id === expected.order_id &&
    Number(origin.line_number) === expected.line_number &&
    origin.quote_id === expected.quote_id &&
    Number(origin.quote_line_number) === expected.quote_line_number;
}

function quoteSealProjectionSql(predicate = '1=1') {
  return `SELECT seal.resource_id
       FROM commerce_resource_origin_seals seal
       JOIN commerce_context_bindings context
        ON context.id=seal.binding_id
        AND context.resource_type='quote'
        AND context.resource_id=seal.resource_id
       JOIN commerce_storefronts storefront
        ON storefront.id=context.storefront_id
        AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
       JOIN catalog_quotes quote ON quote.id=seal.resource_id
       WHERE seal.resource_type='quote' AND ${predicate}
        AND typeof(quote.merchandise_cents)='integer' AND quote.merchandise_cents BETWEEN 0 AND 9007199254740991
        AND seal.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=seal.resource_id)
        AND seal.line_count=(SELECT count(*) FROM commerce_quote_line_origins origin WHERE origin.quote_id=seal.resource_id)
        AND (SELECT coalesce(min(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=seal.resource_id)=0
        AND (SELECT coalesce(max(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=seal.resource_id)=seal.line_count-1
        AND NOT EXISTS (
         SELECT 1 FROM catalog_quote_lines line
         WHERE line.quote_id=seal.resource_id
          AND (
           typeof(line.line_number)<>'integer' OR line.line_number<0 OR
           typeof(line.quantity)<>'integer' OR line.quantity NOT BETWEEN 1 AND 99 OR
           typeof(line.unit_price_cents)<>'integer' OR line.unit_price_cents NOT BETWEEN 0 AND 9007199254740991 OR
           typeof(line.line_total_cents)<>'integer' OR line.line_total_cents NOT BETWEEN 0 AND 9007199254740991 OR
           line.unit_price_cents*line.quantity>9007199254740991 OR
           line.line_total_cents<>line.unit_price_cents*line.quantity
          )
        )
        AND quote.merchandise_cents=(
         SELECT coalesce(total(line.line_total_cents),0) FROM catalog_quote_lines line
         WHERE line.quote_id=seal.resource_id
        )
        AND (
         (quote.status NOT IN ('ready','consumed') AND quote.grand_total_cents IS NULL)
         OR (
           typeof(quote.shipping_cents)='integer' AND quote.shipping_cents BETWEEN 0 AND 9007199254740991 AND
           typeof(quote.handling_cents)='integer' AND quote.handling_cents BETWEEN 0 AND 9007199254740991 AND
           typeof(quote.tax_cents)='integer' AND quote.tax_cents BETWEEN 0 AND 9007199254740991 AND
           typeof(quote.grand_total_cents)='integer' AND quote.grand_total_cents BETWEEN 0 AND 9007199254740991 AND
          quote.grand_total_cents=quote.merchandise_cents+quote.shipping_cents+quote.handling_cents+quote.tax_cents
         )
        )
        AND NOT EXISTS (
         SELECT 1 FROM commerce_quote_line_origins origin
         WHERE origin.quote_id=seal.resource_id AND NOT EXISTS (
          SELECT 1
          FROM catalog_quote_lines line
          JOIN catalog_memberships membership
           ON membership.id=origin.membership_id
           AND membership.artwork_id=line.artwork_id
           AND membership.storefront_id=context.storefront_id
          JOIN catalog_artwork_revisions revision
           ON revision.id=origin.artwork_revision_id
           AND revision.artwork_id=line.artwork_id
           AND revision.content_hash=origin.artwork_revision_hash
          JOIN catalog_membership_revision_bindings binding
           ON binding.membership_id=origin.membership_id
           AND binding.storefront_id=context.storefront_id
           AND binding.membership_content_version=origin.membership_content_version
           AND binding.membership_content_hash=origin.membership_content_hash
           AND binding.artwork_revision_id=origin.artwork_revision_id
           AND binding.artwork_revision_hash=origin.artwork_revision_hash
          WHERE line.quote_id=origin.quote_id AND line.line_number=origin.line_number
           AND line.revision_id=origin.artwork_revision_id
           AND json_extract(line.snapshot_json,'$.membership_id')=origin.membership_id
           AND json_extract(line.snapshot_json,'$.membership_content_version')=origin.membership_content_version
           AND json_extract(line.snapshot_json,'$.membership_content_hash')=origin.membership_content_hash
           AND json_extract(line.snapshot_json,'$.revision_id')=origin.artwork_revision_id
           AND json_extract(line.snapshot_json,'$.content_hash')=origin.artwork_revision_hash
           AND json_extract(line.snapshot_json,'$.configuration_id')=line.configuration_id
         )
        )
        AND NOT EXISTS (
         SELECT 1 FROM commerce_origin_backfill_exceptions exception
         WHERE (exception.resource_type='quote' AND exception.resource_id=seal.resource_id)
           OR (exception.resource_type='context' AND exception.resource_id=seal.binding_id)
         )`;
}

function orderSealProjectionSql(predicate = '1=1') {
  return `SELECT seal.resource_id
     FROM commerce_resource_origin_seals seal
     JOIN commerce_context_bindings context
      ON context.id=seal.binding_id
      AND context.resource_type='order'
      AND context.resource_id=seal.resource_id
     JOIN commerce_storefronts storefront
      ON storefront.id=context.storefront_id
      AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
     JOIN catalog_orders ordered ON ordered.id=seal.resource_id
     JOIN catalog_quotes quote
      ON quote.id=ordered.quote_id
      AND quote.status IN ('ready','consumed')
      AND quote.currency=ordered.currency
      AND quote.merchandise_cents=ordered.merchandise_cents
      AND quote.shipping_cents=ordered.shipping_cents
      AND quote.handling_cents=ordered.handling_cents
      AND quote.tax_cents=ordered.tax_cents
      AND quote.grand_total_cents=ordered.grand_total_cents
     JOIN commerce_context_bindings quote_context
      ON quote_context.resource_type='quote'
      AND quote_context.resource_id=ordered.quote_id
      AND quote_context.storefront_id=context.storefront_id
     JOIN commerce_resource_origin_seals quote_seal
      ON quote_seal.resource_type='quote'
      AND quote_seal.resource_id=ordered.quote_id
      AND quote_seal.binding_id=quote_context.id
     WHERE seal.resource_type='order' AND ${predicate}
      AND seal.line_count=(SELECT count(*) FROM catalog_order_lines line WHERE line.order_id=seal.resource_id)
      AND seal.line_count=(SELECT count(*) FROM commerce_order_line_origins origin WHERE origin.order_id=seal.resource_id)
      AND seal.line_count=(SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=ordered.quote_id)
      AND (SELECT coalesce(min(line.line_number),-1) FROM catalog_order_lines line WHERE line.order_id=seal.resource_id)=0
      AND (SELECT coalesce(max(line.line_number),-1) FROM catalog_order_lines line WHERE line.order_id=seal.resource_id)=seal.line_count-1
      AND (SELECT coalesce(min(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=ordered.quote_id)=0
      AND (SELECT coalesce(max(line.line_number),-1) FROM catalog_quote_lines line WHERE line.quote_id=ordered.quote_id)=seal.line_count-1
      AND NOT EXISTS (
       SELECT 1 FROM commerce_order_line_origins origin
       WHERE origin.order_id=seal.resource_id AND NOT EXISTS (
        SELECT 1
        FROM catalog_order_lines order_line
        JOIN catalog_quote_lines quote_line
         ON quote_line.quote_id=origin.quote_id AND quote_line.line_number=origin.quote_line_number
        JOIN commerce_quote_line_origins quote_origin
         ON quote_origin.quote_id=quote_line.quote_id AND quote_origin.line_number=quote_line.line_number
        WHERE order_line.order_id=origin.order_id AND order_line.line_number=origin.line_number
         AND ordered.quote_id=origin.quote_id
         AND order_line.line_number=quote_line.line_number
         AND order_line.artwork_id IS quote_line.artwork_id
         AND order_line.configuration_id IS quote_line.configuration_id
         AND order_line.quantity IS quote_line.quantity
         AND order_line.unit_price_cents IS quote_line.unit_price_cents
         AND order_line.line_total_cents IS quote_line.line_total_cents
         AND order_line.snapshot_json IS quote_line.snapshot_json
       )
      )
      AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE (exception.resource_type='order' AND exception.resource_id=seal.resource_id)
         OR (exception.resource_type='context' AND exception.resource_id=seal.binding_id)
       )`;
}

async function sealProjectionValid(database, resourceType, resourceId) {
  if (resourceType === 'quote') {
    return !!(await database.prepare(quoteSealProjectionSql('seal.resource_id=?')).bind(resourceId).first());
  }
  if (resourceType !== 'order') return false;
  const order = await database.prepare('SELECT quote_id FROM catalog_orders WHERE id=?').bind(resourceId).first();
  if (!order || !(await sealProjectionValid(database, 'quote', order.quote_id))) return false;
  return !!(await database.prepare(orderSealProjectionSql('seal.resource_id=?')).bind(resourceId).first());
}

async function existingDisposition(database, resourceType, resourceId) {
  const seal = await database.prepare(
    'SELECT binding_id,source_kind,line_count,evidence_hash FROM commerce_resource_origin_seals WHERE resource_type=? AND resource_id=?'
  ).bind(resourceType, resourceId).first();
  const exception = await database.prepare(
    'SELECT reason_code,evidence_hash FROM commerce_origin_backfill_exceptions WHERE resource_type=? AND resource_id=? ORDER BY created_at,id LIMIT 1'
  ).bind(resourceType, resourceId).first();
  if (seal && exception) throw Error('COMMERCE_ORIGIN_DISPOSITION_CONFLICT');
  if (seal) {
    if (!(await sealProjectionValid(database, resourceType, resourceId))) {
      throw Error('COMMERCE_ORIGIN_SEAL_INVALID');
    }
    return {kind: 'sealed', seal};
  }
  return exception ? {kind: 'quarantined', exception} : null;
}

async function quarantine(database, resourceType, resourceId, reasonCode, details, options, paymentEventLink = null) {
  const evidenceHash = await hash({version: 1, resource_type: resourceType, resource_id: resourceId, reason_code: reasonCode, details});
  const id = await deterministicId('origin-exception', {resourceType, resourceId, evidenceHash});
  const detailsJson = JSON.stringify(details);
  if (!options.dryRun) {
    const statements = [database.prepare(
      `INSERT INTO commerce_origin_backfill_exceptions(
        id,resource_type,resource_id,reason_code,evidence_hash,details_json
       ) VALUES(?,?,?,?,?,?)`
    ).bind(id, resourceType, resourceId, reasonCode, evidenceHash, detailsJson)];
    if (paymentEventLink) {
      statements.push(database.prepare(
        `INSERT INTO commerce_payment_event_exception_links(provider,provider_event_id,exception_id)
         VALUES(?,?,?)`
      ).bind(paymentEventLink.provider, paymentEventLink.provider_event_id, id));
    }
    try {
      await database.batch(statements);
    } catch (error) {
      const collision = String(error).includes('UNIQUE') ||
        String(error).includes('COMMERCE_ORIGIN_EXCEPTION_IMMUTABLE') ||
        String(error).includes('COMMERCE_PAYMENT_EVENT_EXCEPTION_LINK_IMMUTABLE');
      if (!collision) throw error;
      const existing = await database.prepare(
        `SELECT id,reason_code,evidence_hash,details_json
         FROM commerce_origin_backfill_exceptions WHERE resource_type=? AND resource_id=?`
      ).bind(resourceType, resourceId).first();
      const exactLink = !paymentEventLink || await database.prepare(
        `SELECT 1 AS exact FROM commerce_payment_event_exception_links
         WHERE provider=? AND provider_event_id=? AND exception_id=?`
      ).bind(paymentEventLink.provider, paymentEventLink.provider_event_id, id).first();
      if (
        !existing || existing.id !== id || existing.reason_code !== reasonCode ||
        existing.evidence_hash !== evidenceHash || existing.details_json !== detailsJson || !exactLink
      ) throw error;
    }
    const durable = await database.prepare(
      `SELECT id,reason_code,evidence_hash,details_json
       FROM commerce_origin_backfill_exceptions WHERE resource_type=? AND resource_id=?`
    ).bind(resourceType, resourceId).first();
    if (
      !durable || durable.id !== id || durable.reason_code !== reasonCode ||
      durable.evidence_hash !== evidenceHash || durable.details_json !== detailsJson
    ) throw Error('Commerce origin quarantine was not durable');
    if (paymentEventLink && !(await database.prepare(
      `SELECT 1 AS exact FROM commerce_payment_event_exception_links
       WHERE provider=? AND provider_event_id=? AND exception_id=?`
    ).bind(paymentEventLink.provider, paymentEventLink.provider_event_id, id).first())) {
      throw Error('Commerce origin quarantine was not durable');
    }
  }
  return {status: options.dryRun ? 'would_quarantine' : 'quarantined', reason_code: reasonCode, evidence_hash: evidenceHash};
}

async function reconcileQuote(database, quote, options) {
  const lines = await rows(database.prepare(
    `SELECT line.*,
      membership.id AS origin_membership_id,
      membership.artwork_id AS origin_membership_artwork_id,
      membership.storefront_id AS origin_storefront_id,
      CASE WHEN binding.membership_id IS NOT NULL AND revision.id IS NOT NULL THEN 1 ELSE 0 END AS origin_binding_exact
     FROM catalog_quote_lines line
     LEFT JOIN catalog_memberships membership
      ON membership.id=json_extract(line.snapshot_json,'$.membership_id')
     LEFT JOIN catalog_membership_revision_bindings binding
      ON binding.membership_id=json_extract(line.snapshot_json,'$.membership_id')
      AND binding.storefront_id=membership.storefront_id
      AND binding.membership_content_version=json_extract(line.snapshot_json,'$.membership_content_version')
      AND binding.membership_content_hash=json_extract(line.snapshot_json,'$.membership_content_hash')
      AND binding.artwork_revision_id=line.revision_id
      AND binding.artwork_revision_hash=json_extract(line.snapshot_json,'$.content_hash')
     LEFT JOIN catalog_artwork_revisions revision
      ON revision.id=binding.artwork_revision_id
      AND revision.artwork_id=line.artwork_id
      AND revision.content_hash=binding.artwork_revision_hash
     WHERE line.quote_id=? ORDER BY line.line_number`
  ).bind(quote.id));
  const details = {line_count: lines.length};
  if (lines.length < 1 || lines.length > 100) {
    return quarantine(database, 'quote', quote.id, 'MISSING_LINES', details, options);
  }
  if (!options.dryRun && lines.length > options.maxLineCount) {
    throw Error('COMMERCE_ORIGIN_OFFLINE_MIGRATION_REQUIRED');
  }
  if (lines.some((line, index) => Number(line.line_number) !== index)) {
    return quarantine(database, 'quote', quote.id, 'MALFORMED_SNAPSHOT', details, options);
  }
  let merchandiseCents = 0;
  for (const line of lines) {
    const quantity = Number(line.quantity);
    const unitPrice = Number(line.unit_price_cents);
    const lineTotal = Number(line.line_total_cents);
    const expected = unitPrice * quantity;
    if (
      !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99 ||
      !Number.isSafeInteger(unitPrice) || unitPrice < 0 ||
      !Number.isSafeInteger(lineTotal) || lineTotal < 0 ||
      !Number.isSafeInteger(expected) || expected !== lineTotal
    ) return quarantine(database, 'quote', quote.id, 'MONETARY_INTEGRITY_MISMATCH', details, options);
    merchandiseCents += lineTotal;
    if (!Number.isSafeInteger(merchandiseCents)) {
      return quarantine(database, 'quote', quote.id, 'MONETARY_INTEGRITY_MISMATCH', details, options);
    }
  }
  const components = [quote.shipping_cents, quote.handling_cents, quote.tax_cents];
  const requiresGrandTotal = ['ready','consumed'].includes(quote.status) || quote.grand_total_cents != null;
  const monetaryHeaderValid = Number.isSafeInteger(quote.merchandise_cents) &&
    quote.merchandise_cents === merchandiseCents && (!requiresGrandTotal || (
      components.every((value) => Number.isSafeInteger(value) && value >= 0) &&
      Number.isSafeInteger(quote.grand_total_cents) &&
      quote.grand_total_cents === merchandiseCents + quote.shipping_cents + quote.handling_cents + quote.tax_cents
    ));
  if (!monetaryHeaderValid) {
    return quarantine(database, 'quote', quote.id, 'MONETARY_INTEGRITY_MISMATCH', details, options);
  }

  const parsed = [];
  for (const line of lines) {
    const snapshot = parseObject(line.snapshot_json);
    if (!validSnapshot(snapshot, line)) {
      return quarantine(database, 'quote', quote.id, 'MALFORMED_SNAPSHOT', details, options);
    }
    if (!line.origin_membership_id || line.origin_membership_artwork_id !== line.artwork_id) {
      return quarantine(database, 'quote', quote.id, 'MISSING_MEMBERSHIP', details, options);
    }
    parsed.push({line, snapshot});
  }

  const storefronts = new Set(lines.map((line) => line.origin_storefront_id));
  if (storefronts.size !== 1) {
    return quarantine(database, 'quote', quote.id, 'MIXED_STOREFRONTS', details, options);
  }
  const storefrontId = lines[0].origin_storefront_id;
  if (storefrontId !== CATHOLIC_STOREFRONT_ID) {
    return quarantine(database, 'quote', quote.id, 'NON_CATHOLIC_LEGACY_UNAUTHORIZED', details, options);
  }

  const expectedOrigins = [];
  for (const {line, snapshot} of parsed) {
    if (Number(line.origin_binding_exact) !== 1) {
      return quarantine(database, 'quote', quote.id, 'MISSING_REVISION_BINDING', details, options);
    }
    expectedOrigins.push({
      quote_id: quote.id,
      line_number: Number(line.line_number),
      membership_id: snapshot.membership_id,
      membership_content_version: snapshot.membership_content_version,
      membership_content_hash: snapshot.membership_content_hash,
      artwork_revision_id: line.revision_id,
      artwork_revision_hash: snapshot.content_hash
    });
  }

  const context = await database.prepare(
    "SELECT id,storefront_id FROM commerce_context_bindings WHERE resource_type='quote' AND resource_id=?"
  ).bind(quote.id).first();
  if (context && context.storefront_id !== storefrontId) {
    return quarantine(database, 'quote', quote.id, 'CONFLICTING_CONTEXT', details, options);
  }
  const existingOrigins = await rows(database.prepare(
    'SELECT * FROM commerce_quote_line_origins WHERE quote_id=? ORDER BY line_number'
  ).bind(quote.id));
  if (existingOrigins.some((origin) => {
    const expected = expectedOrigins.find((candidate) => candidate.line_number === Number(origin.line_number));
    return !expected || !sameOrigin(origin, expected);
  })) {
    return quarantine(database, 'quote', quote.id, 'CONFLICTING_CONTEXT', details, options);
  }

  const bindingId = context?.id || await deterministicId('origin-quote', {resource_type: 'quote', resource_id: quote.id});
  const evidenceLines = parsed.map(({line}) => ({
    line_number: Number(line.line_number),
    artwork_id: line.artwork_id,
    revision_id: line.revision_id,
    configuration_id: line.configuration_id,
    quantity: Number(line.quantity),
    unit_price_cents: Number(line.unit_price_cents),
    line_total_cents: Number(line.line_total_cents),
    snapshot_json: line.snapshot_json
  }));
  const evidenceHash = await hash({
    version: 1,
    resource_type: 'quote',
    resource_id: quote.id,
    storefront_id: storefrontId,
    lines: evidenceLines
  });
  if (options.dryRun) {
    options.wouldSealQuotes.set(quote.id, {storefront_id: storefrontId});
    return {status: 'would_seal', evidence_hash: evidenceHash};
  }

  const statements = [];
  if (!context) statements.push(database.prepare(
    "INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES(?,'quote',?,?)"
  ).bind(bindingId, quote.id, storefrontId));
  for (const expected of expectedOrigins) {
    if (existingOrigins.some((origin) => Number(origin.line_number) === expected.line_number)) continue;
    statements.push(database.prepare(
      `INSERT INTO commerce_quote_line_origins(
        quote_id,line_number,membership_id,membership_content_version,membership_content_hash,
        artwork_revision_id,artwork_revision_hash
       ) VALUES(?,?,?,?,?,?,?)`
    ).bind(
      expected.quote_id,
      expected.line_number,
      expected.membership_id,
      expected.membership_content_version,
      expected.membership_content_hash,
      expected.artwork_revision_id,
      expected.artwork_revision_hash
    ));
  }
  statements.push(database.prepare(
    `INSERT INTO commerce_resource_origin_seals(
      resource_type,resource_id,binding_id,source_kind,line_count,evidence_hash
     ) VALUES('quote',?,?,'VERIFIED_LEGACY',?,?)`
  ).bind(quote.id, bindingId, lines.length, evidenceHash));
  try {
    await database.batch(statements);
  } catch (error) {
    const concurrent = await existingDisposition(database, 'quote', quote.id);
    if (
      concurrent?.kind === 'sealed' && concurrent.seal.binding_id === bindingId &&
      concurrent.seal.source_kind === 'VERIFIED_LEGACY' &&
      Number(concurrent.seal.line_count) === lines.length && concurrent.seal.evidence_hash === evidenceHash
    ) return {status: 'skipped', disposition: 'sealed', concurrent: true};
    throw error;
  }
  return {status: 'sealed', evidence_hash: evidenceHash};
}

async function reconcileOrder(database, order, options) {
  let quoteSeal = await database.prepare(
    `SELECT seal.binding_id,context.storefront_id
     FROM commerce_resource_origin_seals seal
     JOIN commerce_context_bindings context ON context.id=seal.binding_id
     WHERE seal.resource_type='quote' AND seal.resource_id=?
      AND context.resource_type='quote' AND context.resource_id=?`
  ).bind(order.quote_id, order.quote_id).first();
  if (!quoteSeal && options.dryRun) quoteSeal = options.wouldSealQuotes.get(order.quote_id) || null;
  if (!quoteSeal) {
    return quarantine(database, 'order', order.id, 'UNBOUND_PARENT', {quote_id: order.quote_id}, options);
  }
  if (quoteSeal.storefront_id !== CATHOLIC_STOREFRONT_ID) {
    return quarantine(database, 'order', order.id, 'NON_CATHOLIC_LEGACY_UNAUTHORIZED', {quote_id: order.quote_id}, options);
  }
  const quote = await database.prepare('SELECT * FROM catalog_quotes WHERE id=?').bind(order.quote_id).first();
  const monetaryFields = [
    'merchandise_cents','shipping_cents','handling_cents','tax_cents','grand_total_cents'
  ];
  const headerMatches = quote && ['ready','consumed'].includes(quote.status) &&
    quote.currency === order.currency &&
    monetaryFields.every((field) => Number.isSafeInteger(quote[field]) && quote[field] === order[field]);
  if (!headerMatches) {
    return quarantine(database, 'order', order.id, 'QUOTE_ORDER_MISMATCH', {quote_id: order.quote_id}, options);
  }
  const orderLines = await rows(database.prepare(
    'SELECT * FROM catalog_order_lines WHERE order_id=? ORDER BY line_number'
  ).bind(order.id));
  const quoteLines = await rows(database.prepare(
    'SELECT * FROM catalog_quote_lines WHERE quote_id=? ORDER BY line_number'
  ).bind(order.quote_id));
  const details = {quote_id: order.quote_id, line_count: orderLines.length};
  if (orderLines.length < 1 || orderLines.length > 100 || orderLines.length !== quoteLines.length) {
    return quarantine(database, 'order', order.id, 'MISSING_LINES', details, options);
  }
  if (!options.dryRun && orderLines.length > options.maxLineCount) {
    throw Error('COMMERCE_ORIGIN_OFFLINE_MIGRATION_REQUIRED');
  }
  const exactLines = orderLines.every((line, index) => {
    const quoteLine = quoteLines[index];
    return Number(line.line_number) === index && Number(quoteLine?.line_number) === index &&
      line.artwork_id === quoteLine.artwork_id &&
      line.configuration_id === quoteLine.configuration_id &&
      Number(line.quantity) === Number(quoteLine.quantity) &&
      Number(line.unit_price_cents) === Number(quoteLine.unit_price_cents) &&
      Number(line.line_total_cents) === Number(quoteLine.line_total_cents) &&
      line.snapshot_json === quoteLine.snapshot_json;
  });
  if (!exactLines) {
    return quarantine(database, 'order', order.id, 'QUOTE_ORDER_MISMATCH', details, options);
  }

  const context = await database.prepare(
    "SELECT id,storefront_id FROM commerce_context_bindings WHERE resource_type='order' AND resource_id=?"
  ).bind(order.id).first();
  if (context && context.storefront_id !== quoteSeal.storefront_id) {
    return quarantine(database, 'order', order.id, 'CONFLICTING_CONTEXT', details, options);
  }
  const expectedOrigins = orderLines.map((line) => ({
    order_id: order.id,
    line_number: Number(line.line_number),
    quote_id: order.quote_id,
    quote_line_number: Number(line.line_number)
  }));
  const existingOrigins = await rows(database.prepare(
    'SELECT * FROM commerce_order_line_origins WHERE order_id=? ORDER BY line_number'
  ).bind(order.id));
  if (existingOrigins.some((origin) => {
    const expected = expectedOrigins.find((candidate) => candidate.line_number === Number(origin.line_number));
    return !expected || !sameOrderOrigin(origin, expected);
  })) {
    return quarantine(database, 'order', order.id, 'CONFLICTING_CONTEXT', details, options);
  }

  const bindingId = context?.id || await deterministicId('origin-order', {resource_type: 'order', resource_id: order.id});
  const evidenceHash = await hash({
    version: 1,
    resource_type: 'order',
    resource_id: order.id,
    quote_id: order.quote_id,
    storefront_id: quoteSeal.storefront_id,
    lines: orderLines.map((line) => ({
      line_number: Number(line.line_number),
      artwork_id: line.artwork_id,
      configuration_id: line.configuration_id,
      quantity: Number(line.quantity),
      unit_price_cents: Number(line.unit_price_cents),
      line_total_cents: Number(line.line_total_cents),
      snapshot_json: line.snapshot_json
    }))
  });
  if (options.dryRun) {
    options.wouldSealOrders.add(order.id);
    return {status: 'would_seal', evidence_hash: evidenceHash};
  }

  const statements = [];
  if (!context) statements.push(database.prepare(
    "INSERT INTO commerce_context_bindings(id,resource_type,resource_id,storefront_id) VALUES(?,'order',?,?)"
  ).bind(bindingId, order.id, quoteSeal.storefront_id));
  for (const expected of expectedOrigins) {
    if (existingOrigins.some((origin) => Number(origin.line_number) === expected.line_number)) continue;
    statements.push(database.prepare(
      'INSERT INTO commerce_order_line_origins(order_id,line_number,quote_id,quote_line_number) VALUES(?,?,?,?)'
    ).bind(expected.order_id, expected.line_number, expected.quote_id, expected.quote_line_number));
  }
  statements.push(database.prepare(
    `INSERT INTO commerce_resource_origin_seals(
      resource_type,resource_id,binding_id,source_kind,line_count,evidence_hash
     ) VALUES('order',?,?,'VERIFIED_LEGACY',?,?)`
  ).bind(order.id, bindingId, orderLines.length, evidenceHash));
  try {
    await database.batch(statements);
  } catch (error) {
    const concurrent = await existingDisposition(database, 'order', order.id);
    if (
      concurrent?.kind === 'sealed' && concurrent.seal.binding_id === bindingId &&
      concurrent.seal.source_kind === 'VERIFIED_LEGACY' &&
      Number(concurrent.seal.line_count) === orderLines.length && concurrent.seal.evidence_hash === evidenceHash
    ) return {status: 'skipped', disposition: 'sealed', concurrent: true};
    throw error;
  }
  return {status: 'sealed', evidence_hash: evidenceHash};
}

async function paymentEventResourceId(event) {
  return deterministicId('payment-event', {
    provider: event.provider,
    provider_event_id: event.provider_event_id
  });
}

async function reconcileDependentFact(database, resourceType, resourceId, orderId, options) {
  const parent = orderId == null ? null : await database.prepare(
    "SELECT 1 AS sealed FROM commerce_resource_origin_seals WHERE resource_type='order' AND resource_id=?"
  ).bind(orderId).first();
  if (parent || (options.dryRun && options.wouldSealOrders.has(orderId))) return {status: 'sealed_parent'};
  return quarantine(database, resourceType, resourceId, 'UNBOUND_PARENT', {order_id: orderId}, options);
}

async function reconcilePaymentEvent(database, event, options) {
  const resourceId = await paymentEventResourceId(event);
  const parent = event.order_id == null ? null : await database.prepare(
    "SELECT 1 AS sealed FROM commerce_resource_origin_seals WHERE resource_type='order' AND resource_id=?"
  ).bind(event.order_id).first();
  if (!parent && !(options.dryRun && options.wouldSealOrders.has(event.order_id))) {
    return quarantine(database, 'payment_event', resourceId, 'UNBOUND_PARENT', {
      order_id: event.order_id,
      event_provider: event.provider,
      event_payload_hash: event.payload_hash
    }, options, event);
  }
  const attempt = await database.prepare(
    'SELECT 1 AS exact FROM catalog_payment_attempts WHERE order_id=? AND provider=? LIMIT 1'
  ).bind(event.order_id, event.provider).first();
  if (!attempt) {
    return quarantine(
      database,
      'payment_event',
      resourceId,
      'PAYMENT_PROVIDER_MISMATCH',
      {order_id: event.order_id, event_provider: event.provider, event_payload_hash: event.payload_hash},
      options,
      event
    );
  }
  return {status: 'sealed_parent'};
}

async function assertCommerceOriginClassifiedEvidence(database) {
  const conflict = await database.prepare(
    `SELECT 1 AS conflict
     FROM commerce_resource_origin_seals seal
     JOIN commerce_origin_backfill_exceptions exception ON (
      (exception.resource_type=seal.resource_type AND exception.resource_id=seal.resource_id)
      OR (exception.resource_type='context' AND exception.resource_id=seal.binding_id)
     )
     LIMIT 1`
  ).first();
  if (conflict) throw Error('COMMERCE_ORIGIN_DISPOSITION_CONFLICT');

  const invalidQuoteSeal = await database.prepare(
    `WITH valid_quote_seals AS (${quoteSealProjectionSql()})
     SELECT seal.resource_id
     FROM commerce_resource_origin_seals seal
     LEFT JOIN valid_quote_seals valid ON valid.resource_id=seal.resource_id
     WHERE seal.resource_type='quote' AND valid.resource_id IS NULL
     LIMIT 1`
  ).first();
  if (invalidQuoteSeal) throw Error('COMMERCE_ORIGIN_SEAL_INVALID');
  const invalidOrderSeal = await database.prepare(
    `WITH valid_order_seals AS (${orderSealProjectionSql()})
     SELECT seal.resource_id
     FROM commerce_resource_origin_seals seal
     LEFT JOIN valid_order_seals valid ON valid.resource_id=seal.resource_id
     WHERE seal.resource_type='order' AND valid.resource_id IS NULL
     LIMIT 1`
  ).first();
  if (invalidOrderSeal) throw Error('COMMERCE_ORIGIN_SEAL_INVALID');

  const invalidEventDisposition = await database.prepare(
    `SELECT resource_id FROM (
      SELECT exception.id AS resource_id
      FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='payment_event' AND NOT EXISTS (
       SELECT 1 FROM commerce_payment_event_exception_links link
       WHERE link.exception_id=exception.id
      )
      UNION ALL
      SELECT link.provider || ':' || link.provider_event_id
      FROM commerce_payment_event_exception_links link
      WHERE NOT EXISTS (
       SELECT 1
       FROM catalog_payment_events event
       JOIN commerce_origin_backfill_exceptions exception ON exception.id=link.exception_id
       WHERE event.provider=link.provider AND event.provider_event_id=link.provider_event_id
        AND exception.resource_type='payment_event'
        AND json_extract(exception.details_json,'$.event_provider')=event.provider
        AND json_extract(exception.details_json,'$.order_id') IS event.order_id
        AND json_extract(exception.details_json,'$.event_payload_hash')=event.payload_hash
        AND (
         (exception.reason_code='UNBOUND_PARENT' AND (
          event.order_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM commerce_resource_origin_seals seal
           WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
          )
         ))
         OR (exception.reason_code='PAYMENT_PROVIDER_MISMATCH' AND event.order_id IS NOT NULL
          AND EXISTS (
           SELECT 1 FROM commerce_resource_origin_seals seal
           WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
          )
          AND NOT EXISTS (
           SELECT 1 FROM catalog_payment_attempts attempt
           WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
          )
         )
        )
       )
      ) LIMIT 1`
  ).first();
  if (invalidEventDisposition) throw Error('COMMERCE_PAYMENT_EVENT_EXCEPTION_INVALID');
}

export async function assertCommerceOriginDataReady(database) {
  await assertCommerceOriginClassifiedEvidence(database);

  const classificationIssue = await database.prepare(
    `SELECT issue,resource_id FROM (
      SELECT 'missing' AS issue,quote.id AS resource_id
      FROM catalog_quotes quote
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='quote' AND seal.resource_id=quote.id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='quote' AND exception.resource_id=quote.id
      )
      UNION ALL
      SELECT 'missing',ordered.id
      FROM catalog_orders ordered
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=ordered.id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='order' AND exception.resource_id=ordered.id
      )
      UNION ALL
      SELECT 'missing',context.id
      FROM commerce_context_bindings context
      WHERE (
      (context.resource_type='quote' AND NOT EXISTS (
       SELECT 1 FROM catalog_quotes quote WHERE quote.id=context.resource_id
      )) OR (context.resource_type='order' AND NOT EXISTS (
       SELECT 1 FROM catalog_orders ordered WHERE ordered.id=context.resource_id
      ))
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='context' AND exception.resource_id=context.id
      )
      UNION ALL
      SELECT 'missing',reservation.id
      FROM catalog_inventory_reservations reservation
      WHERE NOT EXISTS (
        SELECT 1 FROM commerce_resource_origin_seals seal
        WHERE seal.resource_type='order' AND seal.resource_id=reservation.order_id
      ) AND NOT EXISTS (
        SELECT 1 FROM commerce_origin_backfill_exceptions exception
        WHERE exception.resource_type='reservation' AND exception.resource_id=reservation.id
      )
      UNION ALL
      SELECT 'missing',attempt.id
      FROM catalog_payment_attempts attempt
      WHERE NOT EXISTS (
        SELECT 1 FROM commerce_resource_origin_seals seal
        WHERE seal.resource_type='order' AND seal.resource_id=attempt.order_id
      ) AND NOT EXISTS (
        SELECT 1 FROM commerce_origin_backfill_exceptions exception
        WHERE exception.resource_type='payment_attempt' AND exception.resource_id=attempt.id
      )
      UNION ALL
      SELECT 'missing',event.provider || ':' || event.provider_event_id
      FROM catalog_payment_events event
      WHERE (
      event.order_id IS NULL
      OR NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
      )
      OR NOT EXISTS (
       SELECT 1 FROM catalog_payment_attempts attempt
       WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
      )
      ) AND NOT EXISTS (
      SELECT 1 FROM commerce_payment_event_exception_links link
      WHERE link.provider=event.provider AND link.provider_event_id=event.provider_event_id
      )
     ) LIMIT 1`
  ).first();
  if (classificationIssue) throw Error('Commerce origin reconciliation is incomplete');
  return true;
}

export async function reconcileCommerceOrigins(database, input = {}) {
  const explicitResourceLimit = Number.isSafeInteger(input.maxResources) && input.maxResources >= 1 && input.maxResources <= 10000;
  const options = {
    dryRun: input.dryRun === true,
    interruptAfter: Number.isSafeInteger(input.interruptAfter) && input.interruptAfter >= 0 ? input.interruptAfter : null,
    maxResources: explicitResourceLimit ? input.maxResources : 10,
    maxWorkUnits: explicitResourceLimit ? Number.POSITIVE_INFINITY : 32,
    maxLineCount: Number.isSafeInteger(input.maxLineCount) && input.maxLineCount >= 1 && input.maxLineCount <= 100 ? input.maxLineCount : 32,
    wouldSealQuotes: new Map(),
    wouldSealOrders: new Set()
  };
  const report = {
    dry_run: options.dryRun,
    processed: 0,
    quotes: {sealed: 0, quarantined: 0, skipped: 0, would_seal: 0, would_quarantine: 0},
    orders: {sealed: 0, quarantined: 0, skipped: 0, would_seal: 0, would_quarantine: 0},
    dependents: {sealed: 0, quarantined: 0, skipped: 0, would_seal: 0, would_quarantine: 0},
    contexts: {sealed: 0, quarantined: 0, skipped: 0, would_seal: 0, would_quarantine: 0}
  };
  if (options.dryRun) await assertCommerceOriginClassifiedEvidence(database);
  const record = (bucket, result) => {
    const key = result.status === 'quarantined' ? 'quarantined'
      : result.status === 'would_quarantine' ? 'would_quarantine'
      : result.status === 'would_seal' ? 'would_seal'
      : result.status === 'sealed' ? 'sealed'
      : 'skipped';
    bucket[key] += 1;
    report.processed += 1;
  };
  const interrupt = () => {
    if (options.interruptAfter !== null && report.processed >= options.interruptAfter) {
      throw Error('COMMERCE_ORIGIN_RECONCILIATION_INTERRUPTED');
    }
  };
  const reconciliationNeeded = await database.prepare(
    `SELECT 1 AS needed FROM (
      SELECT quote.id AS resource_id
      FROM catalog_quotes quote
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='quote' AND seal.resource_id=quote.id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='quote' AND exception.resource_id=quote.id
      )
      UNION ALL
      SELECT ordered.id
      FROM catalog_orders ordered
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=ordered.id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='order' AND exception.resource_id=ordered.id
      )
      UNION ALL
      SELECT reservation.id
      FROM catalog_inventory_reservations reservation
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=reservation.order_id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='reservation' AND exception.resource_id=reservation.id
      )
      UNION ALL
      SELECT attempt.id
      FROM catalog_payment_attempts attempt
      WHERE NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=attempt.order_id
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='payment_attempt' AND exception.resource_id=attempt.id
      )
      UNION ALL
      SELECT event.provider || ':' || event.provider_event_id
      FROM catalog_payment_events event
      WHERE (
       event.order_id IS NULL
       OR NOT EXISTS (
        SELECT 1 FROM commerce_resource_origin_seals seal
        WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
       )
       OR NOT EXISTS (
        SELECT 1 FROM catalog_payment_attempts attempt
        WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
       )
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_payment_event_exception_links link
       WHERE link.provider=event.provider AND link.provider_event_id=event.provider_event_id
      )
      UNION ALL
      SELECT context.id
      FROM commerce_context_bindings context
      WHERE (
       (context.resource_type='quote' AND NOT EXISTS (
        SELECT 1 FROM catalog_quotes quote WHERE quote.id=context.resource_id
       )) OR (context.resource_type='order' AND NOT EXISTS (
        SELECT 1 FROM catalog_orders ordered WHERE ordered.id=context.resource_id
       ))
      ) AND NOT EXISTS (
       SELECT 1 FROM commerce_origin_backfill_exceptions exception
       WHERE exception.resource_type='context' AND exception.resource_id=context.id
      )
     ) LIMIT 1`
  ).first();
  if (!reconciliationNeeded) {
    if (!options.dryRun) await assertCommerceOriginDataReady(database);
    return report;
  }
  const candidateLimit = options.maxResources + 1;

  const quotes = await rows(database.prepare(
    `SELECT quote.*,
      (SELECT count(*) FROM catalog_quote_lines line WHERE line.quote_id=quote.id) AS origin_line_count
     FROM catalog_quotes quote
     WHERE NOT EXISTS (
      SELECT 1 FROM commerce_resource_origin_seals seal
      WHERE seal.resource_type='quote' AND seal.resource_id=quote.id
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='quote' AND exception.resource_id=quote.id
     ) ORDER BY quote.created_at,quote.id LIMIT ?`
  ).bind(candidateLimit));
  const orders = await rows(database.prepare(
    `SELECT ordered.*,
      (SELECT count(*) FROM catalog_order_lines line WHERE line.order_id=ordered.id) AS origin_line_count
     FROM catalog_orders ordered
     WHERE NOT EXISTS (
      SELECT 1 FROM commerce_resource_origin_seals seal
      WHERE seal.resource_type='order' AND seal.resource_id=ordered.id
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='order' AND exception.resource_id=ordered.id
     ) ORDER BY ordered.created_at,ordered.id LIMIT ?`
  ).bind(candidateLimit));
  const danglingContexts = await rows(database.prepare(
    `SELECT context.id,context.resource_type,context.resource_id
     FROM commerce_context_bindings context
     WHERE (
      (context.resource_type='quote' AND NOT EXISTS (
       SELECT 1 FROM catalog_quotes quote WHERE quote.id=context.resource_id
      )) OR (context.resource_type='order' AND NOT EXISTS (
       SELECT 1 FROM catalog_orders ordered WHERE ordered.id=context.resource_id
      ))
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='context' AND exception.resource_id=context.id
     ) ORDER BY context.id LIMIT ?`
  ).bind(candidateLimit));
  const coreCount = quotes.length + orders.length + danglingContexts.length;
  const coreWorkUnits = quotes.reduce((total, quote) => total + 6 + Number(quote.origin_line_count || 0), 0) +
    orders.reduce((total, order) => total + 11 + Number(order.origin_line_count || 0), 0) +
    danglingContexts.length * 3;
  if (coreCount > options.maxResources || coreWorkUnits > options.maxWorkUnits) {
    throw Error('COMMERCE_ORIGIN_MIGRATION_REQUIRED');
  }

  for (const quote of quotes) {
    interrupt();
    record(report.quotes, await reconcileQuote(database, quote, options));
  }
  for (const order of orders) {
    interrupt();
    record(report.orders, await reconcileOrder(database, order, options));
  }
  for (const context of danglingContexts) {
    interrupt();
    const result = await quarantine(
      database,
      'context',
      context.id,
      'DANGLING_CONTEXT',
      {resource_type: context.resource_type, resource_id: context.resource_id},
      options
    );
    record(report.contexts, result);
  }

  const reservations = await rows(database.prepare(
    `SELECT reservation.id,reservation.order_id
     FROM catalog_inventory_reservations reservation
     WHERE NOT EXISTS (
      SELECT 1 FROM commerce_resource_origin_seals seal
      WHERE seal.resource_type='order' AND seal.resource_id=reservation.order_id
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='reservation' AND exception.resource_id=reservation.id
     ) ORDER BY reservation.created_at,reservation.id LIMIT ?`
  ).bind(candidateLimit));
  const attempts = await rows(database.prepare(
    `SELECT attempt.id,attempt.order_id
     FROM catalog_payment_attempts attempt
     WHERE NOT EXISTS (
      SELECT 1 FROM commerce_resource_origin_seals seal
      WHERE seal.resource_type='order' AND seal.resource_id=attempt.order_id
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_origin_backfill_exceptions exception
      WHERE exception.resource_type='payment_attempt' AND exception.resource_id=attempt.id
     ) ORDER BY attempt.created_at,attempt.id LIMIT ?`
  ).bind(candidateLimit));
  const events = await rows(database.prepare(
    `SELECT event.provider,event.provider_event_id,event.order_id,event.payload_hash,
      EXISTS (
       SELECT 1 FROM catalog_payment_attempts attempt
       WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
      ) AS provider_attempt_exact
     FROM catalog_payment_events event
     WHERE (
      event.order_id IS NULL
      OR NOT EXISTS (
       SELECT 1 FROM commerce_resource_origin_seals seal
       WHERE seal.resource_type='order' AND seal.resource_id=event.order_id
      )
      OR NOT EXISTS (
       SELECT 1 FROM catalog_payment_attempts attempt
       WHERE attempt.order_id=event.order_id AND attempt.provider=event.provider
      )
     ) AND NOT EXISTS (
      SELECT 1 FROM commerce_payment_event_exception_links link
      WHERE link.provider=event.provider AND link.provider_event_id=event.provider_event_id
     )
     ORDER BY event.received_at,event.provider,event.provider_event_id LIMIT ?`
  ).bind(candidateLimit));
  const dependentCount = reservations.length + attempts.length + events.length;
  const dependentWorkUnits = reservations.reduce(
    (total, reservation) => total + (options.dryRun && options.wouldSealOrders.has(reservation.order_id) ? 1 : 4), 0
  ) + attempts.reduce(
    (total, attempt) => total + (options.dryRun && options.wouldSealOrders.has(attempt.order_id) ? 1 : 4), 0
  ) + events.reduce(
    (total, event) => total + (
      options.dryRun && options.wouldSealOrders.has(event.order_id) && Number(event.provider_attempt_exact) === 1 ? 2 : 7
    ), 0
  );
  if (coreCount + dependentCount > options.maxResources || coreWorkUnits + dependentWorkUnits > options.maxWorkUnits) {
    throw Error('COMMERCE_ORIGIN_MIGRATION_REQUIRED');
  }
  for (const reservation of reservations) {
    interrupt();
    record(report.dependents, await reconcileDependentFact(
      database, 'reservation', reservation.id, reservation.order_id, options
    ));
  }
  for (const attempt of attempts) {
    interrupt();
    record(report.dependents, await reconcileDependentFact(
      database, 'payment_attempt', attempt.id, attempt.order_id, options
    ));
  }
  for (const event of events) {
    interrupt();
    record(report.dependents, await reconcilePaymentEvent(database, event, options));
  }
  if (!options.dryRun) await assertCommerceOriginDataReady(database);
  return report;
}
