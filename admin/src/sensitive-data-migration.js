import {
  isSensitiveEnvelope,
  protectSensitiveJson,
  revealSensitiveJson
} from './sensitive-data.js';

const DEFAULT_ROW_LIMIT = 500;
const MAX_ROW_LIMIT = 1_000;
const MARKER_ACTOR = 'system:sensitive-data-migration';
const MARKER_ACTION = 'sensitive_data_encryption_v1';
const ALLOWED_CONFIG_FIELDS = new Set([
  'packing_strategy',
  'tax_registration_reference',
  'payment_merchant_reference'
]);

function envelopeAtPathSql(column, path = '$') {
  const typeExpression = path === '$'
    ? `json_type(${column})`
    : `json_type(${column},'${path}')`;
  const valueExpression = path === '$'
    ? column
    : `json_extract(${column},'${path}')`;
  const fieldPath = (field) => path === '$' ? `$.${field}` : `${path}.${field}`;
  return `(CASE WHEN ${typeExpression}='object' THEN CASE WHEN
    json_type(${column},'${fieldPath('v')}')='integer'
    AND json_extract(${column},'${fieldPath('v')}')=1
    AND json_extract(${column},'${fieldPath('alg')}')='A256GCM'
    AND json_type(${column},'${fieldPath('kid')}')='text'
    AND json_type(${column},'${fieldPath('iv')}')='text'
    AND json_type(${column},'${fieldPath('ciphertext')}')='text'
    AND (SELECT count(*) FROM json_each(${valueExpression}))=5
    THEN 1 ELSE 0 END ELSE 0 END=1)`;
}

function standaloneEnvelopeSql(column) {
  return `(CASE WHEN json_valid(${column})=1 THEN CASE WHEN ${envelopeAtPathSql(column)}
    THEN 1 ELSE 0 END ELSE 0 END=1)`;
}

const SETTINGS_ORIGIN_ENVELOPE_SQL = envelopeAtPathSql('settings_row.shipping_origin_json');
const QUOTE_ADDRESS_ENVELOPE_SQL = envelopeAtPathSql('quote_row.address_json');
const ORDER_ADDRESS_PRESENT_SQL = "json_type(order_row.delivery_json,'$.address') IS NOT NULL AND json_type(order_row.delivery_json,'$.address')<>'null'";
const ORDER_CHECKOUT_PRESENT_SQL = "json_type(order_row.delivery_json,'$.checkout_url') IS NOT NULL AND json_type(order_row.delivery_json,'$.checkout_url')<>'null'";
const ORDER_ADDRESS_ENVELOPE_SQL = envelopeAtPathSql('order_row.delivery_json', '$.address');
const ORDER_CHECKOUT_ENVELOPE_SQL = envelopeAtPathSql('order_row.delivery_json', '$.checkout_url');
const ORDER_TRACKING_ENVELOPE_SQL = standaloneEnvelopeSql('order_row.tracking_reference');
const ORDER_HAS_SENSITIVE_SQL = `(
  (${ORDER_ADDRESS_PRESENT_SQL})
  OR (${ORDER_CHECKOUT_PRESENT_SQL})
  OR order_row.tracking_reference IS NOT NULL
)`;
const ORDER_NEEDS_MIGRATION_SQL = `(
  ((${ORDER_ADDRESS_PRESENT_SQL}) AND NOT ${ORDER_ADDRESS_ENVELOPE_SQL})
  OR ((${ORDER_CHECKOUT_PRESENT_SQL}) AND NOT ${ORDER_CHECKOUT_ENVELOPE_SQL})
  OR (order_row.tracking_reference IS NOT NULL AND NOT ${ORDER_TRACKING_ENVELOPE_SQL})
)`;

function migrationRequired(report, cause = null) {
  const error = new Error('Sensitive data migration is required');
  error.status = 503;
  error.details = {code: 'SENSITIVE_DATA_MIGRATION_REQUIRED', report};
  if (cause) error.cause = cause;
  return error;
}

function rows(result) {
  return Array.isArray(result?.results) ? result.results : [];
}

function changeCount(result) {
  return Number(result?.meta?.changes ?? result?.changes ?? 0);
}

function parseJson(value) {
  if (typeof value !== 'string') return {ok: false, value: null};
  try {
    return {ok: true, value: JSON.parse(value)};
  } catch {
    return {ok: false, value: null};
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function blocker(report, code, count = 1) {
  const existing = report.blockers.find((item) => item.code === code);
  if (existing) existing.count += count;
  else report.blockers.push({code, count});
}

function validateStoredConfig(value) {
  if (!isRecord(value)) return false;
  if (Object.keys(value).some((key) => !ALLOWED_CONFIG_FIELDS.has(key))) return false;
  if (value.packing_strategy != null && value.packing_strategy !== 'separate_packages') return false;
  if (value.tax_registration_reference != null && (
    typeof value.tax_registration_reference !== 'string'
    || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,199}$/.test(value.tax_registration_reference)
    || !/[A-Za-z]/.test(value.tax_registration_reference)
    || /(?:^|\D)(?:\d{2}-?\d{7}|\d{3}-?\d{2}-?\d{4})(?:$|\D)/.test(value.tax_registration_reference)
  )) return false;
  if (value.payment_merchant_reference != null && (
    typeof value.payment_merchant_reference !== 'string'
    || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,159}$/.test(value.payment_merchant_reference)
  )) return false;
  return true;
}

async function checkedProtectedValue(env, context, value, expectedType, report) {
  if (isSensitiveEnvelope(value)) {
    const plaintext = await revealSensitiveJson(env, context, value);
    if (!expectedType(plaintext)) throw new Error('Protected value has an invalid plaintext shape');
    report.verified_envelopes += 1;
    return {value, changed: false};
  }
  if (!expectedType(value)) throw new Error('Legacy value has an invalid plaintext shape');
  return {value: await protectSensitiveJson(env, context, value), changed: true};
}

function markerStatement(database, now) {
  return database.prepare(
    `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json,created_at)
     SELECT NULL,?,?,?,?
     WHERE NOT EXISTS (
       SELECT 1 FROM catalog_audit_events
       WHERE artwork_id IS NULL AND actor=? AND action=?
     )
       AND NOT EXISTS (
         SELECT 1 FROM catalog_idempotency_records
         WHERE scope='quote' AND (expires_at IS NULL OR expires_at>?)
       )
       AND NOT EXISTS (
         SELECT 1 FROM catalog_store_settings settings_row
         WHERE settings_row.shipping_origin_json IS NOT NULL
           AND NOT ${SETTINGS_ORIGIN_ENVELOPE_SQL}
       )
       AND NOT EXISTS (
         SELECT 1 FROM catalog_settings_commands
         WHERE shipping_origin_json IS NOT NULL OR config_json<>'{}'
       )
       AND NOT EXISTS (
         SELECT 1 FROM catalog_quotes quote_row
         WHERE quote_row.address_json IS NOT NULL
           AND NOT ${QUOTE_ADDRESS_ENVELOPE_SQL}
       )
       AND NOT EXISTS (
         SELECT 1 FROM catalog_orders order_row
         WHERE ${ORDER_NEEDS_MIGRATION_SQL}
       )`
  ).bind(
    MARKER_ACTOR,
    MARKER_ACTION,
    JSON.stringify({format: 'nyahsark.sensitive-data-encryption.v1'}),
    now,
    MARKER_ACTOR,
    MARKER_ACTION,
    now
  );
}

/**
 * Reconciles the legacy commerce fields that can be converted without weakening
 * the existing immutable evidence model. The function writes no plaintext to
 * logs or its returned report. It is intended to run after schema readiness and
 * before request routing.
 *
 * Plaintext quote addresses are deliberately not rewritten because the catalog
 * quote immutability trigger makes the address part of retained quote evidence.
 * Their presence produces a precise fail-closed report instead.
 */
export async function reconcileSensitiveDataAtRest(database, env, options = {}) {
  if (!database?.prepare || !database?.batch) throw new TypeError('D1 database binding is required');
  const fullScanProof = options.fullScanProof === true;
  const now = Number.isSafeInteger(options.now) && options.now >= 0
    ? options.now
    : Math.floor(Date.now() / 1000);
  const rowLimit = Number.isSafeInteger(options.rowLimit)
    && options.rowLimit >= 1
    && options.rowLimit <= MAX_ROW_LIMIT
    ? options.rowLimit
    : DEFAULT_ROW_LIMIT;
  const report = {
    format: 'nyahsark.sensitive-data-migration-report.v1',
    marker_present: false,
    settings_origin_migrated: false,
    settings_commands_scrubbed: 0,
    orders_migrated: 0,
    verified_envelopes: 0,
    expired_quote_idempotency_records_cleared: 0,
    blockers: []
  };

  const marker = await database.prepare(
    `SELECT id FROM catalog_audit_events
     WHERE artwork_id IS NULL AND actor=? AND action=?
     ORDER BY id DESC LIMIT 1`
  ).bind(MARKER_ACTOR, MARKER_ACTION).first();
  const markerPresent = Boolean(marker);
  // A legacy audit event was not protected by source-table invalidation
  // triggers. It may retain its historical reporting role, but a new durable
  // readiness certificate must be based on a complete scan which does not
  // trust that event to narrow quote or order candidates.
  const legacyMarkerTrustedForSelection = markerPresent && !fullScanProof;
  const quoteSelection = legacyMarkerTrustedForSelection
    ? `quote_row.address_json IS NOT NULL AND NOT ${QUOTE_ADDRESS_ENVELOPE_SQL}`
    : 'quote_row.address_json IS NOT NULL';
  const orderSelection = legacyMarkerTrustedForSelection ? ORDER_NEEDS_MIGRATION_SQL : ORDER_HAS_SENSITIVE_SQL;
  const [settings, commandsToScrub, quoteResult, orderResult] = await Promise.all([
    database.prepare(
      `SELECT version,shipping_origin_json,tax_status,payment_status,payment_mode,
              handling_cents,handling_scope,config_json
       FROM catalog_store_settings WHERE id=1`
    ).first(),
    database.prepare(
      `SELECT count(*) AS count FROM catalog_settings_commands
       WHERE shipping_origin_json IS NOT NULL OR config_json<>'{}'`
    ).first(),
    database.prepare(
      `SELECT quote_row.id,quote_row.address_json FROM catalog_quotes quote_row
       WHERE ${quoteSelection} ORDER BY quote_row.created_at,quote_row.id LIMIT ?`
    ).bind(rowLimit + 1).all(),
    database.prepare(
      `SELECT order_row.id,order_row.delivery_json,order_row.tracking_reference,
              EXISTS(
                SELECT 1
                FROM commerce_resource_origin_seals seal
                JOIN commerce_context_bindings context ON context.id=seal.binding_id
                WHERE seal.resource_type='order' AND seal.resource_id=order_row.id
                  AND context.resource_type='order' AND context.resource_id=order_row.id
              ) AS origin_sealed
       FROM catalog_orders order_row
       WHERE ${orderSelection}
       ORDER BY order_row.created_at,order_row.id LIMIT ?`
    ).bind(rowLimit + 1).all()
  ]);

  if (!settings) blocker(report, 'STORE_SETTINGS_MISSING');
  report.marker_present = markerPresent;
  report.settings_commands_scrubbed = Number(commandsToScrub?.count || 0);

  const quotes = rows(quoteResult);
  const orders = rows(orderResult);
  if (quotes.length > rowLimit) blocker(report, 'QUOTE_SCAN_LIMIT_EXCEEDED', quotes.length);
  if (orders.length > rowLimit) blocker(report, 'ORDER_SCAN_LIMIT_EXCEEDED', orders.length);

  const writeStatements = [];
  if (settings) {
    const config = parseJson(settings.config_json);
    if (!config.ok || !validateStoredConfig(config.value)) {
      blocker(report, 'STORE_SETTINGS_CONFIG_REVIEW_REQUIRED');
    }

    if (settings.shipping_origin_json != null) {
      const origin = parseJson(settings.shipping_origin_json);
      if (!origin.ok) {
        blocker(report, 'STORE_SETTINGS_ORIGIN_INVALID');
      } else {
        try {
          const protectedOrigin = await checkedProtectedValue(
            env,
            {scope: 'catalog_store_settings', recordId: '1', field: 'shipping_origin_json'},
            origin.value,
            isRecord,
            report
          );
          if (protectedOrigin.changed && config.ok && validateStoredConfig(config.value)) {
            report.settings_origin_migrated = true;
            writeStatements.push(database.prepare(
              `INSERT INTO catalog_settings_commands(
                 id,expected_version,shipping_origin_json,tax_status,payment_status,payment_mode,
                 handling_cents,handling_scope,config_json,actor
               ) VALUES(?,?,?,?,?,?,?,?,?,?)`
            ).bind(
              crypto.randomUUID(),
              settings.version,
              JSON.stringify(protectedOrigin.value),
              settings.tax_status,
              settings.payment_status,
              settings.payment_mode,
              settings.handling_cents,
              settings.handling_scope,
              JSON.stringify(config.value),
              MARKER_ACTOR
            ));
          }
        } catch {
          blocker(report, 'STORE_SETTINGS_ORIGIN_PROTECTION_FAILED');
        }
      }
    }
  }

  for (const quote of quotes.slice(0, rowLimit)) {
    const parsed = parseJson(quote.address_json);
    if (!parsed.ok) {
      blocker(report, 'QUOTE_ADDRESS_INVALID');
      continue;
    }
    try {
      const checked = await checkedProtectedValue(
        env,
        {scope: 'catalog_quotes', recordId: quote.id, field: 'address_json'},
        parsed.value,
        isRecord,
        report
      );
      if (checked.changed) blocker(report, 'PLAINTEXT_QUOTE_ADDRESS_IMMUTABLE');
    } catch {
      blocker(report, 'QUOTE_ADDRESS_PROTECTION_FAILED');
    }
  }

  for (const order of orders.slice(0, rowLimit)) {
    const parsedDelivery = parseJson(order.delivery_json);
    if (!parsedDelivery.ok || !isRecord(parsedDelivery.value)) {
      blocker(report, 'ORDER_DELIVERY_INVALID');
      continue;
    }

    const delivery = {...parsedDelivery.value};
    let tracking = order.tracking_reference;
    let changed = false;
    try {
      if (delivery.address != null) {
        const checked = await checkedProtectedValue(
          env,
          {scope: 'catalog_orders', recordId: order.id, field: 'delivery.address'},
          delivery.address,
          isRecord,
          report
        );
        delivery.address = checked.value;
        changed ||= checked.changed;
      }
      if (delivery.checkout_url != null) {
        const checked = await checkedProtectedValue(
          env,
          {scope: 'catalog_orders', recordId: order.id, field: 'delivery.checkout_url'},
          delivery.checkout_url,
          (value) => typeof value === 'string' && value.length >= 1,
          report
        );
        delivery.checkout_url = checked.value;
        changed ||= checked.changed;
      }
      if (tracking != null) {
        const decoded = parseJson(tracking);
        const stored = decoded.ok && isSensitiveEnvelope(decoded.value)
          ? decoded.value
          : (decoded.ok && typeof decoded.value === 'string' ? decoded.value : tracking);
        const checked = await checkedProtectedValue(
          env,
          {scope: 'catalog_orders', recordId: order.id, field: 'tracking_reference'},
          stored,
          (value) => typeof value === 'string' && value.length >= 1,
          report
        );
        tracking = JSON.stringify(checked.value);
        changed ||= checked.changed;
      }
    } catch {
      blocker(report, 'ORDER_SENSITIVE_VALUE_PROTECTION_FAILED');
      continue;
    }

    if (!changed) continue;
    if (Number(order.origin_sealed) !== 1) {
      blocker(report, 'UNSEALED_ORDER_REQUIRES_RECONCILIATION');
      continue;
    }

    const nextDelivery = JSON.stringify(delivery);
    writeStatements.push(database.prepare(
      `UPDATE catalog_orders
       SET delivery_json=CASE
             WHEN delivery_json=? AND tracking_reference IS ? THEN ?
             ELSE NULL
           END,
           tracking_reference=CASE
             WHEN delivery_json=? AND tracking_reference IS ? THEN ?
             ELSE tracking_reference
           END
       WHERE id=?`
    ).bind(
      order.delivery_json,
      order.tracking_reference,
      nextDelivery,
      order.delivery_json,
      order.tracking_reference,
      tracking,
      order.id
    ));
    report.orders_migrated += 1;
  }

  if (!report.marker_present || fullScanProof) {
    const active = await database.prepare(
      `SELECT count(*) AS count FROM catalog_idempotency_records
       WHERE scope='quote' AND (expires_at IS NULL OR expires_at>?)`
    ).bind(now).first();
    if (Number(active?.count || 0) > 0) {
      blocker(report, 'ACTIVE_LEGACY_QUOTE_IDEMPOTENCY_RECORDS', Number(active.count));
    }
  }

  if (report.blockers.length > 0) throw migrationRequired(report);

  writeStatements.push(database.prepare(
    `UPDATE catalog_settings_commands SET shipping_origin_json=NULL,config_json='{}'
     WHERE shipping_origin_json IS NOT NULL OR config_json<>'{}'`
  ));
  writeStatements.push(database.prepare(
    `DELETE FROM catalog_idempotency_records
     WHERE scope='quote' AND expires_at IS NOT NULL AND expires_at<=?`
  ).bind(now));
  if (!report.marker_present) writeStatements.push(markerStatement(database, now));

  let results;
  try {
    results = await database.batch(writeStatements);
  } catch (error) {
    throw migrationRequired(report, error);
  }
  const cleanupOffset = writeStatements.length - (report.marker_present ? 2 : 3);
  report.settings_commands_scrubbed = changeCount(results?.[cleanupOffset]);
  report.expired_quote_idempotency_records_cleared = changeCount(results?.[cleanupOffset + 1]);

  const completedMarker = await database.prepare(
    `SELECT id FROM catalog_audit_events
     WHERE artwork_id IS NULL AND actor=? AND action=?
     ORDER BY id DESC LIMIT 1`
  ).bind(MARKER_ACTOR, MARKER_ACTION).first();
  if (!completedMarker) {
    blocker(report, 'ACTIVE_LEGACY_QUOTE_IDEMPOTENCY_RECORDS');
    throw migrationRequired(report);
  }
  report.marker_present = true;
  return report;
}

