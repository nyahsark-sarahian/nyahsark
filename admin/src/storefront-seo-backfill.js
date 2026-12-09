import {normalizeStorefrontSeoFields, storefrontSeoHash} from './storefront-membership-seo-service.js';

const BASELINE_ACTOR = 'system:storefront-seo-baseline';
const BASELINE_PROVENANCE = 'legacy-seo-baseline-v1';
const first = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

function baselineTitle(value) {
  return String(value ?? '').normalize('NFKC').trim();
}

function baselineDescriptionSource(value) {
  return String(value ?? '').normalize('NFKC').replace(/[ \t\r\n]+/gu, ' ').trim();
}

function boundedDescription(value) {
  const source = baselineDescriptionSource(value);
  const kept = [];
  let bytes = 0;
  for (const point of source) {
    if (kept.length >= 320) break;
    const width = new TextEncoder().encode(point).byteLength;
    if (bytes + width > 2048) break;
    kept.push(point);
    bytes += width;
  }
  return kept.join('');
}

function conflict(code, membershipId) {
  const error = new Error(membershipId ? `${code}:${membershipId}` : code);
  error.code = code;
  if (membershipId) error.membership_id = membershipId;
  return error;
}

async function captureCandidates(database) {
  let state = await first(database.prepare(`SELECT candidates_captured
    FROM catalog_membership_seo_migration_state WHERE id='storefront-membership-seo-v1'`));
  if (!state) throw conflict('STOREFRONT_SEO_MIGRATION_STATE_MISSING');
  if (Number(state.candidates_captured) === 1) return false;
  try {
    await database.batch([
      database.prepare(`INSERT OR IGNORE INTO catalog_membership_seo_backfill_candidates(
          membership_id,storefront_id,membership_content_version,membership_content_hash,captured_at
        ) SELECT id,storefront_id,content_version,content_hash,unixepoch() FROM catalog_memberships`),
      database.prepare(`UPDATE catalog_membership_seo_migration_state
        SET candidates_captured=1,captured_at=unixepoch()
        WHERE id='storefront-membership-seo-v1' AND candidates_captured=0`)
    ]);
    return true;
  } catch (error) {
    state = await first(database.prepare(`SELECT candidates_captured
      FROM catalog_membership_seo_migration_state WHERE id='storefront-membership-seo-v1'`));
    if (Number(state?.candidates_captured) === 1) return false;
    throw error;
  }
}

async function expectedBaseline(row) {
  const normalized = normalizeStorefrontSeoFields({
    seoTitle: baselineTitle(row.public_title),
    metaDescription: boundedDescription(row.public_description)
  });
  const seoHash = await storefrontSeoHash({
    storefrontId: row.storefront_id,
    membershipId: row.membership_id,
    membershipContentVersion: Number(row.membership_content_version),
    membershipContentHash: row.membership_content_hash,
    seoTitle: normalized.seoTitle,
    metaDescription: normalized.metaDescription,
    locale: row.locale,
    direction: row.direction
  });
  return {...normalized, seoHash};
}

function exactBaselineVersion(row, expected) {
  return row.version_storefront_id === row.storefront_id
    && Number(row.version_content_version) === Number(row.membership_content_version)
    && row.version_content_hash === row.membership_content_hash
    && Number(row.seo_version) === 1 && row.seo_hash === expected.seoHash
    && row.seo_title === expected.seoTitle && row.meta_description === expected.metaDescription
    && row.version_locale === row.locale && row.version_direction === row.direction
    && row.normalization_form === 'NFKC' && row.source_kind === 'LEGACY_BASELINE'
    && row.actor_subject === BASELINE_ACTOR;
}

export async function reconcileStorefrontSeoBaselines(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new Error('Atomic storefront SEO database is required');
  }
  const captured = await captureCandidates(database);
  const candidates = await all(database.prepare(`SELECT
      x.membership_id,x.storefront_id,x.membership_content_version,x.membership_content_hash,
      m.content_version AS current_content_version,m.content_hash AS current_content_hash,
      m.publication_state,m.public_title,m.public_description,m.locale,m.direction,
      v.storefront_id AS version_storefront_id,v.membership_content_version AS version_content_version,
      v.membership_content_hash AS version_content_hash,v.seo_version,v.seo_hash,
      v.seo_title,v.meta_description,v.locale AS version_locale,v.direction AS version_direction,
      v.normalization_form,v.source_kind,v.actor_subject,
      h.seo_version AS head_seo_version,h.seo_hash AS head_seo_hash,
      rb.membership_content_version AS revision_binding_version,
      rb.membership_content_hash AS revision_binding_hash,
      sb.seo_version AS binding_seo_version,sb.seo_hash AS binding_seo_hash,
      sb.binding_kind,sb.provenance
    FROM catalog_membership_seo_backfill_candidates x
    JOIN catalog_memberships m ON m.id=x.membership_id AND m.storefront_id=x.storefront_id
    LEFT JOIN catalog_membership_seo_versions v ON v.membership_id=x.membership_id AND v.seo_version=1
    LEFT JOIN catalog_membership_seo_heads h ON h.membership_id=x.membership_id
    LEFT JOIN catalog_membership_revision_bindings rb
      ON rb.membership_id=x.membership_id AND rb.membership_content_version=x.membership_content_version
    LEFT JOIN catalog_membership_seo_bindings sb
      ON sb.membership_id=x.membership_id AND sb.membership_content_version=x.membership_content_version
    ORDER BY x.storefront_id,x.membership_id`));
  const statements = [];
  let insertedVersions = 0;
  let insertedHeads = 0;
  let insertedBindings = 0;
  for (const row of candidates) {
    const current = Number(row.current_content_version) === Number(row.membership_content_version)
      && row.current_content_hash === row.membership_content_hash;
    if (row.seo_version == null && !current) {
      throw conflict('STOREFRONT_SEO_BASELINE_CONTEXT_CHANGED', row.membership_id);
    }
    const expected = current ? await expectedBaseline(row) : null;
    if (row.seo_version == null) {
      statements.push(database.prepare(`INSERT INTO catalog_membership_seo_versions(
          membership_id,storefront_id,membership_content_version,membership_content_hash,
          seo_version,seo_hash,seo_title,meta_description,locale,direction,
          normalization_form,source_kind,actor_subject,created_at
        ) VALUES(?,?,?,?,1,?,?,?,?,?,'NFKC','LEGACY_BASELINE',?,unixepoch())`).bind(
        row.membership_id, row.storefront_id, Number(row.membership_content_version),
        row.membership_content_hash, expected.seoHash, expected.seoTitle, expected.metaDescription,
        row.locale, row.direction, BASELINE_ACTOR
      ));
      insertedVersions += 1;
    } else if (current && !exactBaselineVersion(row, expected)) {
      throw conflict('STOREFRONT_SEO_BASELINE_VERSION_CONFLICT', row.membership_id);
    } else if (row.source_kind !== 'LEGACY_BASELINE') {
      throw conflict('STOREFRONT_SEO_BASELINE_PROVENANCE_CONFLICT', row.membership_id);
    }
    const baselineHash = expected?.seoHash ?? row.seo_hash;
    if (row.head_seo_version == null) {
      statements.push(database.prepare(`INSERT INTO catalog_membership_seo_heads(
          membership_id,storefront_id,membership_content_version,membership_content_hash,
          seo_version,seo_hash,updated_at
        ) VALUES(?,?,?,?,1,?,unixepoch())`).bind(
        row.membership_id, row.storefront_id, Number(row.membership_content_version),
        row.membership_content_hash, baselineHash
      ));
      insertedHeads += 1;
    }
    const hasRevisionBinding = row.revision_binding_version != null
      && Number(row.revision_binding_version) === Number(row.membership_content_version)
      && row.revision_binding_hash === row.membership_content_hash;
    const preservesHistoricalPublication = ['CATALOG_APPROVED', 'PUBLISHED'].includes(row.publication_state);
    if (hasRevisionBinding && preservesHistoricalPublication && row.binding_seo_version == null) {
      statements.push(database.prepare(`INSERT INTO catalog_membership_seo_bindings(
          membership_id,storefront_id,membership_content_version,membership_content_hash,
          seo_version,seo_hash,binding_kind,approval_command_id,approved_at,provenance
        ) VALUES(?,?,?,?,1,?,'LEGACY_BASELINE',NULL,unixepoch(),?)`).bind(
        row.membership_id, row.storefront_id, Number(row.membership_content_version),
        row.membership_content_hash, baselineHash, BASELINE_PROVENANCE
      ));
      insertedBindings += 1;
    } else if (hasRevisionBinding && preservesHistoricalPublication && row.binding_kind === 'LEGACY_BASELINE' && (
      Number(row.binding_seo_version) !== 1 || row.binding_seo_hash !== baselineHash
      || row.provenance !== BASELINE_PROVENANCE
    )) {
      throw conflict('STOREFRONT_SEO_BASELINE_BINDING_CONFLICT', row.membership_id);
    }
  }
  if (statements.length) await database.batch(statements);
  await assertStorefrontSeoDataReady(database);
  return {
    captured,
    candidate_count: candidates.length,
    inserted_versions: insertedVersions,
    inserted_heads: insertedHeads,
    inserted_bindings: insertedBindings
  };
}

export async function assertStorefrontSeoDataReady(database) {
  if (!database?.prepare) throw new Error('Storefront SEO database is required');
  const state = await first(database.prepare(`SELECT candidates_captured
    FROM catalog_membership_seo_migration_state WHERE id='storefront-membership-seo-v1'`));
  if (Number(state?.candidates_captured) !== 1) throw conflict('STOREFRONT_SEO_MIGRATION_INCOMPLETE');
  const brokenHead = await first(database.prepare(`SELECT h.membership_id
    FROM catalog_membership_seo_heads h
    LEFT JOIN catalog_membership_seo_versions v
      ON v.membership_id=h.membership_id AND v.seo_version=h.seo_version AND v.seo_hash=h.seo_hash
    WHERE v.membership_id IS NULL OR v.storefront_id<>h.storefront_id
      OR v.membership_content_version<>h.membership_content_version
      OR v.membership_content_hash<>h.membership_content_hash LIMIT 1`));
  if (brokenHead) throw conflict('STOREFRONT_SEO_HEAD_INTEGRITY', brokenHead.membership_id);
  const brokenBinding = await first(database.prepare(`SELECT b.membership_id
    FROM catalog_membership_seo_bindings b
    LEFT JOIN catalog_membership_seo_versions v
      ON v.membership_id=b.membership_id AND v.seo_version=b.seo_version AND v.seo_hash=b.seo_hash
    WHERE v.membership_id IS NULL OR v.storefront_id<>b.storefront_id
      OR v.membership_content_version<>b.membership_content_version
      OR v.membership_content_hash<>b.membership_content_hash LIMIT 1`));
  if (brokenBinding) throw conflict('STOREFRONT_SEO_BINDING_INTEGRITY', brokenBinding.membership_id);
  const missingBaseline = await first(database.prepare(`SELECT x.membership_id
    FROM catalog_membership_seo_backfill_candidates x
    LEFT JOIN catalog_membership_seo_versions v
      ON v.membership_id=x.membership_id AND v.seo_version=1
      AND v.storefront_id=x.storefront_id
      AND v.membership_content_version=x.membership_content_version
      AND v.membership_content_hash=x.membership_content_hash
      AND v.source_kind='LEGACY_BASELINE'
    WHERE v.membership_id IS NULL LIMIT 1`));
  if (missingBaseline) throw conflict('STOREFRONT_SEO_BASELINE_MISSING', missingBaseline.membership_id);
  const missingPublicBinding = await first(database.prepare(`SELECT m.id AS membership_id
    FROM catalog_memberships m
    JOIN catalog_membership_revision_bindings rb
      ON rb.membership_id=m.id AND rb.membership_content_version=m.content_version
      AND rb.membership_content_hash=m.content_hash AND rb.storefront_id=m.storefront_id
    LEFT JOIN catalog_membership_seo_bindings sb
      ON sb.membership_id=m.id AND sb.membership_content_version=m.content_version
      AND sb.membership_content_hash=m.content_hash AND sb.storefront_id=m.storefront_id
    WHERE m.publication_state IN ('CATALOG_APPROVED','PUBLISHED') AND sb.membership_id IS NULL
    LIMIT 1`));
  if (missingPublicBinding) throw conflict('STOREFRONT_SEO_PUBLIC_BINDING_MISSING', missingPublicBinding.membership_id);
  return true;
}
