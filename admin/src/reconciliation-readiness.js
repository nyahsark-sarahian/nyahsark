export const RECONCILIATION_SCHEMA_LEVEL = 158;

export const RECONCILIATION_DOMAINS = Object.freeze({
  COMMERCE_ORIGIN_ATTRIBUTION: 'commerce-origin-attribution',
  STOREFRONT_SEO_BASELINE: 'storefront-seo-baseline',
  SENSITIVE_DATA_AT_REST: 'sensitive-data-at-rest'
});

// Evidence hashes are deliberately fixed, code-owned constants. Their inputs
// describe the reconciler, its terminal proof, and the immutable guards that
// make that proof durable. They contain no database values or secrets.
//
// sha256("nyahsark.reconciliation.commerce-origin-attribution.v1|migration:0014-storefront-commerce-attribution|proof:assertCommerceOriginDataReady|guards:commerce-origin-seals-and-immutable-context")
// sha256("nyahsark.reconciliation.storefront-seo-baseline.v1|migration:0012-storefront-membership-seo|proof:assertStorefrontSeoDataReady|guards:immutable-seo-versions-heads-bindings")
// sha256("nyahsark.reconciliation.sensitive-data-at-rest.v1|migration:0166-sensitive-data-reconciliation-readiness|proof:reconcileSensitiveDataAtRest-full-scan|guards:catalog_store_settings(shipping_origin_json,config_json);catalog_settings_commands(shipping_origin_json,config_json);catalog_quotes(address_json);catalog_orders(delivery_json,tracking_reference);catalog_idempotency_records(scope,expires_at);insert-delete-all")
const SPECIFICATIONS = Object.freeze({
  [RECONCILIATION_DOMAINS.COMMERCE_ORIGIN_ATTRIBUTION]: Object.freeze({
    domain: RECONCILIATION_DOMAINS.COMMERCE_ORIGIN_ATTRIBUTION,
    targetVersion: 1,
    evidenceHash: '8d492b3756267dfdf8150034c4016e94d883a25f31040310eee8911da1d56319',
    schemaLevel: RECONCILIATION_SCHEMA_LEVEL
  }),
  [RECONCILIATION_DOMAINS.STOREFRONT_SEO_BASELINE]: Object.freeze({
    domain: RECONCILIATION_DOMAINS.STOREFRONT_SEO_BASELINE,
    targetVersion: 1,
    evidenceHash: '760847b6b0401b6109f7165a7bc2ad2713f35751b23c0061be2411a670ae38ff',
    schemaLevel: RECONCILIATION_SCHEMA_LEVEL
  }),
  [RECONCILIATION_DOMAINS.SENSITIVE_DATA_AT_REST]: Object.freeze({
    domain: RECONCILIATION_DOMAINS.SENSITIVE_DATA_AT_REST,
    targetVersion: 1,
    evidenceHash: '593295d7855c3127683dedada1e01c0875d6c60f5ec8f4caf7f2233b51e47611',
    schemaLevel: RECONCILIATION_SCHEMA_LEVEL
  })
});

export const RECONCILIATION_SPECIFICATIONS = SPECIFICATIONS;

const EXPECTED_DOMAINS = Object.freeze(Object.keys(SPECIFICATIONS));
const PROJECTION_FIELDS = Object.freeze(EXPECTED_DOMAINS.map((domain, index) => Object.freeze({
  domain,
  column: `reconciliation_readiness_${index}`,
  specification: SPECIFICATIONS[domain]
})));
const PROJECTION = Object.freeze({
  sql: PROJECTION_FIELDS.map(({column}) => `EXISTS (
      SELECT 1 FROM catalog_reconciliation_readiness readiness_marker
      WHERE typeof(readiness_marker.domain)='text'
        AND readiness_marker.domain=?
        AND typeof(readiness_marker.target_version)='integer'
        AND readiness_marker.target_version=?
        AND typeof(readiness_marker.evidence_hash)='text'
        AND readiness_marker.evidence_hash=?
        AND typeof(readiness_marker.schema_level)='integer'
        AND readiness_marker.schema_level=?
        AND typeof(readiness_marker.completed_at)='integer'
        AND readiness_marker.completed_at BETWEEN 1 AND 9007199254740991
    ) AS ${column}`).join(',\n    '),
  bindings: Object.freeze(PROJECTION_FIELDS.flatMap(({specification: expected}) => [
    expected.domain,
    expected.targetVersion,
    expected.evidenceHash,
    expected.schemaLevel
  ]))
});
const readinessProofs = new WeakMap();

function specification(domain) {
  const expected = SPECIFICATIONS[domain];
  if (!expected) throw new Error('Unknown reconciliation readiness domain');
  return expected;
}

function exactMarker(row, expected) {
  return row?.domain === expected.domain
    && row.target_version === expected.targetVersion
    && row.evidence_hash === expected.evidenceHash
    && row.schema_level === expected.schemaLevel
    && Number.isSafeInteger(row.completed_at)
    && row.completed_at > 0;
}

export function reconciliationReadinessProjection() {
  return PROJECTION;
}

export function createReconciliationReadinessProof(database, rows) {
  if (!database?.prepare) throw new Error('Reconciliation readiness database is required');
  if (!Array.isArray(rows) || rows.length < 1) {
    throw new Error('Reconciliation readiness projection returned an invalid result');
  }
  const readiness = {};
  for (const {domain, column} of PROJECTION_FIELDS) {
    const value = rows[0]?.[column];
    if ((value !== 0 && value !== 1) || rows.some((row) => row?.[column] !== value)) {
      throw new Error('Reconciliation readiness projection returned an invalid result');
    }
    readiness[domain] = value === 1;
  }
  const proof = Object.freeze({});
  readinessProofs.set(proof, Object.freeze({
    database,
    readiness: Object.freeze(readiness)
  }));
  return proof;
}

function fullyReadyFromProof(database, proof) {
  const snapshot = readinessProofs.get(proof);
  if (snapshot?.database !== database) return null;
  return EXPECTED_DOMAINS.every((domain) => snapshot.readiness[domain] === true)
    ? snapshot.readiness
    : null;
}

export async function readReconciliationReadinessWithProof(database, proof) {
  return fullyReadyFromProof(database, proof) ?? readReconciliationReadiness(database);
}

export async function readReconciliationReadiness(database) {
  if (!database?.prepare) throw new Error('Reconciliation readiness database is required');
  const placeholders = EXPECTED_DOMAINS.map(() => '?').join(',');
  const response = await database.prepare(`SELECT domain,target_version,evidence_hash,schema_level,completed_at
    FROM catalog_reconciliation_readiness
    WHERE domain IN (${placeholders})
    ORDER BY domain
    LIMIT ${EXPECTED_DOMAINS.length}`).bind(...EXPECTED_DOMAINS).all();
  if (!Array.isArray(response?.results)) {
    throw new Error('Reconciliation readiness query returned an invalid result');
  }

  const rows = new Map();
  for (const row of response.results) {
    if (!EXPECTED_DOMAINS.includes(row?.domain) || rows.has(row.domain)) {
      throw new Error('Reconciliation readiness query returned an invalid marker set');
    }
    rows.set(row.domain, row);
  }
  return Object.freeze(Object.fromEntries(EXPECTED_DOMAINS.map((domain) => [
    domain,
    exactMarker(rows.get(domain), SPECIFICATIONS[domain])
  ])));
}

async function writeReconciliationMarker(database, expected) {
  await database.prepare(`INSERT INTO catalog_reconciliation_readiness(
      domain,target_version,evidence_hash,schema_level,completed_at
    ) VALUES(?,?,?,?,unixepoch())
    ON CONFLICT(domain) DO UPDATE SET
      target_version=excluded.target_version,
      evidence_hash=excluded.evidence_hash,
      schema_level=excluded.schema_level,
      completed_at=excluded.completed_at
    WHERE target_version<>excluded.target_version
       OR evidence_hash<>excluded.evidence_hash
       OR schema_level<>excluded.schema_level
       OR typeof(completed_at)<>'integer'
       OR completed_at NOT BETWEEN 1 AND 9007199254740991`).bind(
    expected.domain,
    expected.targetVersion,
    expected.evidenceHash,
    expected.schemaLevel
  ).run();
}

async function clearMismatchedReconciliationMarker(database, expected) {
  // Remove only the stale evidence observed by this code version. If another
  // cold start has already installed the exact current marker, the predicate
  // is false and this process cannot erase that concurrent success.
  await database.prepare(`DELETE FROM catalog_reconciliation_readiness
    WHERE domain=?
      AND (target_version<>? OR evidence_hash<>? OR schema_level<>?
        OR typeof(completed_at)<>'integer'
        OR completed_at NOT BETWEEN 1 AND 9007199254740991)`).bind(
    expected.domain,
    expected.targetVersion,
    expected.evidenceHash,
    expected.schemaLevel
  ).run();
}

export async function reconcileDomainIfNeeded(database, readiness, domain, reconcileAndProve) {
  const expected = specification(domain);
  if (readiness?.[domain] !== true && readiness?.[domain] !== false) {
    throw new Error('Reconciliation readiness snapshot is invalid');
  }
  if (readiness[domain]) return Object.freeze({domain, reconciled: false});
  if (typeof reconcileAndProve !== 'function') {
    throw new Error('Reconciliation proof callback is required');
  }

  await clearMismatchedReconciliationMarker(database, expected);
  // The callback owns both repair and the domain's full integrity proof. A
  // rejection exits before the marker write, so corrupt or partially repaired
  // data can never be certified ready.
  await reconcileAndProve();
  await writeReconciliationMarker(database, expected);
  return Object.freeze({domain, reconciled: true});
}

export async function refreshReconciliationReadinessAfter(database, readiness, reconciliation) {
  const domain = reconciliation?.domain;
  specification(domain);
  if (readiness?.[domain] !== true && readiness?.[domain] !== false) {
    throw new Error('Reconciliation readiness snapshot is invalid');
  }
  if (reconciliation.reconciled !== true && reconciliation.reconciled !== false) {
    throw new Error('Reconciliation result is invalid');
  }
  return reconciliation.reconciled
    ? readReconciliationReadiness(database)
    : readiness;
}
