import {HttpError} from './http.js';

export const STOREFRONT_PREVIEW_ROUTES = Object.freeze({
  '/api/admin/storefronts/catholic-christian/catalog-preview': Object.freeze({
    slug: 'catholic-christian',
    storefront_key: 'CATHOLIC_CHRISTIAN'
  }),
  '/api/admin/storefronts/hebrew-jewish/catalog-preview': Object.freeze({
    slug: 'hebrew-jewish',
    storefront_key: 'HEBREW_JEWISH'
  })
});

const PAGE_SIZE = 10;
const MAX_PAGE = 1_000_000;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const PUBLICATION_STATES = Object.freeze([
  'DRAFT', 'CONTENT_REVIEW', 'APPROVED', 'CHANGES_REQUIRED', 'REJECTED',
  'CATALOG_APPROVED', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'
]);
const AUTHORING_STATES = Object.freeze(['DRAFT', 'CHANGES_REQUIRED']);
const EMPTY_STATE = 'No catalog memberships are recorded for this storefront.';
const UNSAFE_SEO_TEXT = /[\p{Cc}\p{Cs}]|[\u00ad\u0600-\u0605\u061c\u06dd\u070f\u0890\u0891\u08e2\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff\ufff9-\ufffb]|[\u{110bd}\u{110cd}\u{13430}-\u{1343f}\u{1bca0}-\u{1bca3}\u{1d173}-\u{1d17a}\u{e0001}\u{e0020}-\u{e007f}]/u;

const one = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

export function assertPreviewRouteAgreement(searchParams, route) {
  const slugs = searchParams.getAll('storefront');
  const keys = searchParams.getAll('storefront_key');
  if (slugs.some((value) => value !== route.slug) || keys.some((value) => value !== route.storefront_key)) {
    throw new HttpError(404, 'Storefront not found');
  }
}

function approvalPresent(value) {
  return typeof value === 'string' && value.trim().length >= 8;
}

function validId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function validHash(value, minimum, maximum = minimum) {
  return typeof value === 'string' && value.length >= minimum && value.length <= maximum && HASH_PATTERN.test(value);
}

function validSeoText(value, maximumCodePoints, maximumBytes, required = false) {
  if (typeof value !== 'string') return false;
  let normalized;
  try { normalized = value.normalize('NFKC').trim(); } catch { return false; }
  return normalized === value
    && (!required || normalized.length > 0)
    && Array.from(normalized).length <= maximumCodePoints
    && new TextEncoder().encode(normalized).byteLength <= maximumBytes
    && !UNSAFE_SEO_TEXT.test(normalized);
}

function validSeoVersionRow(row) {
  return Number.isSafeInteger(row?.seo_version) && row.seo_version > 0
    && validHash(row.seo_hash, 64)
    && validSeoText(row.seo_title, 160, 512, true)
    && validSeoText(row.meta_description, 320, 2048);
}

function exactSeoBinding(row) {
  return Number.isSafeInteger(row?.bound_seo_version) && row.bound_seo_version > 0
    && validHash(row.bound_seo_hash, 64)
    && row.bound_seo_version === row.seo_version
    && row.bound_seo_hash === row.seo_hash;
}

function positiveSeoEligible(row) {
  if (row?.seo_source_kind === 'OWNER_AUTHORED') return true;
  return (row?.publication_state === 'CATALOG_APPROVED' || row?.publication_state === 'UNPUBLISHED')
    && row.seo_source_kind === 'LEGACY_BASELINE'
    && exactSeoBinding(row)
    && row.binding_kind === 'LEGACY_BASELINE'
    && row.binding_provenance === 'legacy-seo-baseline-v1';
}

export function previewCommandContext(row, {seoSchema = false} = {}) {
  if (
    !row ||
    row.archived_at != null ||
    !validId(row.id) ||
    !PUBLICATION_STATES.includes(row.publication_state) ||
    !Number.isSafeInteger(row.content_version) ||
    row.content_version < 1 ||
    !validHash(row.content_hash, 64) ||
    !validId(row.published_revision_id) ||
    !validHash(row.artwork_revision_hash, 16, 128)
  ) return null;
  const context = {
    membership_id: row.id,
    expected_state: row.publication_state,
    expected_content_version: row.content_version,
    expected_content_hash: row.content_hash,
    artwork_revision_id: row.published_revision_id,
    artwork_revision_hash: row.artwork_revision_hash
  };
  if (seoSchema) {
    const seoMatches = validSeoVersionRow(row)
      && row.seo_membership_content_version === row.content_version
      && row.seo_membership_content_hash === row.content_hash
      && positiveSeoEligible(row)
      && (!['CATALOG_APPROVED', 'UNPUBLISHED'].includes(row.publication_state) || (
        exactSeoBinding(row)
      ));
    context.expected_seo_version = seoMatches ? row.seo_version : null;
    context.expected_seo_hash = seoMatches ? row.seo_hash : null;
  }
  return context;
}

export function previewSeoContext(row) {
  if (
    !row ||
    row.archived_at != null ||
    Number(row.is_bound) !== 0 ||
    !validId(row.id) ||
    !AUTHORING_STATES.includes(row.publication_state) ||
    !Number.isSafeInteger(row.content_version) ||
    row.content_version < 1 ||
    !validHash(row.content_hash, 64)
  ) return null;
  const headPresent = row.seo_version != null || row.seo_hash != null;
  const validHead = validSeoVersionRow(row);
  if (headPresent && !validHead) return null;
  const exactHead = validHead
    && row.seo_membership_content_version === row.content_version
    && row.seo_membership_content_hash === row.content_hash;
  return {
    membership_id: row.id,
    expected_membership_content_version: row.content_version,
    expected_membership_content_hash: row.content_hash,
    expected_seo_version: exactHead ? row.seo_version : null,
    expected_seo_hash: exactHead ? row.seo_hash : null
  };
}

export function previewAuthoringContext(row) {
  if (
    !row ||
    row.archived_at != null ||
    Number(row.is_bound) !== 0 ||
    !validId(row.id) ||
    !AUTHORING_STATES.includes(row.publication_state) ||
    !Number.isSafeInteger(row.content_version) ||
    row.content_version < 1 ||
    !validHash(row.content_hash, 64) ||
    !validId(row.published_revision_id) ||
    !validHash(row.artwork_revision_hash, 16, 128)
  ) return null;
  return {
    membership_id: row.id,
    expected_content_version: row.content_version,
    expected_content_hash: row.content_hash
  };
}

export function previewLifecycleContext(row) {
  if (
    !row ||
    !validId(row.id) ||
    !PUBLICATION_STATES.includes(row.publication_state) ||
    !Number.isSafeInteger(row.content_version) ||
    row.content_version < 1 ||
    !validHash(row.content_hash, 64) ||
    ![0, 1].includes(row.is_bound)
  ) return null;
  return {
    membership_id: row.id,
    expected_state: row.publication_state,
    expected_content_version: row.content_version,
    expected_content_hash: row.content_hash
  };
}

function privateDisplayUrl(assetId) {
  return typeof assetId === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(assetId)
    ? `/api/admin/media/${encodeURIComponent(assetId)}/display`
    : null;
}

function privateAuthoringDisplayUrl(assetId) {
  return validId(assetId)
    ? `/api/admin/media/${encodeURIComponent(assetId)}/display`
    : null;
}

function countsFrom(row) {
  const counts = {all: Number(row?.all_count ?? 0)};
  for (const state of PUBLICATION_STATES) counts[state] = Number(row?.[`${state.toLowerCase()}_count`] ?? 0);
  return counts;
}

async function storefrontOrder(database, storefrontId) {
  const state = await one(database.prepare(`SELECT version
    FROM catalog_storefront_membership_order_state
    WHERE storefront_id=?`).bind(storefrontId));
  if (!state || !Number.isSafeInteger(state.version) || state.version < 0) {
    throw new HttpError(503, 'Storefront membership order is unavailable');
  }
  const integrity = await one(database.prepare(`SELECT
      (SELECT count(*) FROM catalog_memberships WHERE storefront_id=?) AS membership_count,
      (SELECT count(*) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS order_count,
      (SELECT count(DISTINCT position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS distinct_positions,
      (SELECT min(position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS minimum_position,
      (SELECT max(position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS maximum_position,
      (SELECT count(*)
        FROM catalog_storefront_membership_order ordering
        LEFT JOIN catalog_memberships membership ON membership.id=ordering.membership_id
        WHERE ordering.storefront_id=?
          AND (membership.id IS NULL OR membership.storefront_id<>ordering.storefront_id)) AS invalid_rows`).bind(
    storefrontId, storefrontId, storefrontId, storefrontId, storefrontId, storefrontId
  ));
  const membershipCount = Number(integrity?.membership_count ?? -1);
  const orderCount = Number(integrity?.order_count ?? -1);
  const distinctPositions = Number(integrity?.distinct_positions ?? -1);
  const minimumPosition = integrity?.minimum_position == null ? null : Number(integrity.minimum_position);
  const maximumPosition = integrity?.maximum_position == null ? null : Number(integrity.maximum_position);
  const invalidRows = Number(integrity?.invalid_rows ?? -1);
  const validEmpty = membershipCount === 0 && orderCount === 0 && distinctPositions === 0
    && minimumPosition === null && maximumPosition === null;
  const validPopulated = membershipCount > 0 && orderCount === membershipCount
    && distinctPositions === membershipCount && minimumPosition === 0
    && maximumPosition === membershipCount - 1;
  if (invalidRows !== 0 || (!validEmpty && !validPopulated)) {
    throw new HttpError(503, 'Storefront membership order is unavailable');
  }
  return Object.freeze({version: state.version, membershipCount});
}

async function seoSchemaAvailable(database) {
  try {
    const row = await one(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='table' AND name IN (
        'catalog_membership_seo_versions','catalog_membership_seo_heads','catalog_membership_seo_bindings'
      )`));
    const count = Number(row?.object_count);
    if (count === 0) return false;
    if (count !== 3) throw new HttpError(503, 'Storefront SEO preview is unavailable');
    const marker = await one(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='index' AND name='catalog_membership_seo_schema_v1'`));
    if (Number(marker?.object_count) !== 1) throw new HttpError(503, 'Storefront SEO preview is unavailable');
    return true;
  } catch (error) {
    if (error instanceof HttpError || Number.isInteger(error?.status)) throw error;
    throw new HttpError(503, 'Storefront SEO preview is unavailable');
  }
}

async function seoPreviewRows(database, rows, storefrontId) {
  const values = new Map();
  if (!rows.length || !(await seoSchemaAvailable(database))) return {available: false, values};
  const placeholders = rows.map(() => '?').join(',');
  const seoRows = await all(database.prepare(`SELECT
      m.id AS membership_id,
      h.membership_content_version AS seo_membership_content_version,
      h.membership_content_hash AS seo_membership_content_hash,
      h.seo_version,h.seo_hash,
      v.seo_title,v.meta_description,v.source_kind AS seo_source_kind,
      b.seo_version AS bound_seo_version,b.seo_hash AS bound_seo_hash,
      b.binding_kind,b.provenance AS binding_provenance
    FROM catalog_memberships m
    LEFT JOIN catalog_membership_seo_heads h
      ON h.membership_id=m.id AND h.storefront_id=m.storefront_id
    LEFT JOIN catalog_membership_seo_versions v
      ON v.membership_id=h.membership_id
      AND v.storefront_id=h.storefront_id
      AND v.membership_content_version=h.membership_content_version
      AND v.membership_content_hash=h.membership_content_hash
      AND v.seo_version=h.seo_version
      AND v.seo_hash=h.seo_hash
    LEFT JOIN catalog_membership_seo_bindings b
      ON b.membership_id=m.id
      AND b.storefront_id=m.storefront_id
      AND b.membership_content_version=m.content_version
      AND b.membership_content_hash=m.content_hash
    WHERE m.id IN (${placeholders}) AND m.storefront_id=?`).bind(...rows.map((row) => row.id), storefrontId));
  for (const row of seoRows) values.set(row.membership_id, row);
  return {available: true, values};
}

export async function getStorefrontCatalogPreview(database, storefrontKey, options = {}) {
  const route = Object.values(STOREFRONT_PREVIEW_ROUTES).find((item) => item.storefront_key === storefrontKey);
  if (!route) throw new HttpError(404, 'Storefront not found');
  const page = options.page ?? 1;
  if (!Number.isSafeInteger(page) || page < 1 || page > MAX_PAGE) throw new HttpError(400, 'page is invalid');
  const storefront = await one(database.prepare(
    `SELECT id FROM commerce_storefronts WHERE storefront_key=?`
  ).bind(route.storefront_key));
  if (!storefront) throw new HttpError(404, 'Storefront not found');
  const ordering = await storefrontOrder(database, storefront.id);
  const countSql = `SELECT count(*) AS all_count, ${PUBLICATION_STATES.map((state) =>
    `sum(CASE WHEN m.publication_state='${state}' THEN 1 ELSE 0 END) AS ${state.toLowerCase()}_count`
  ).join(', ')} FROM catalog_memberships m WHERE m.storefront_id=?`;
  const counts = countsFrom(await one(database.prepare(countSql).bind(storefront.id)));
  const pages = Math.max(1, Math.ceil(counts.all / PAGE_SIZE));
  const effective = Math.min(page, pages);
  const rows = await all(database.prepare(`SELECT a.stable_id,m.id,m.storefront_slug,m.public_title,m.public_description,m.taxonomy_label,
      m.publication_state,m.offered_for_sale,m.locale,m.direction,m.content_version,m.content_hash,m.approval_ref,
      ordering.position AS storefront_position,
      h.archived_at,h.published_revision_id,r.content_hash AS artwork_revision_hash,
      EXISTS(SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id) AS is_bound
    FROM catalog_memberships m
    JOIN catalog_artworks a ON a.id=m.artwork_id
    JOIN catalog_storefront_membership_order ordering
      ON ordering.membership_id=m.id
      AND ordering.storefront_id=m.storefront_id
    LEFT JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
      AND h.archived_at IS NULL
      AND h.published_revision_id IS NOT NULL
    LEFT JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
      AND r.artwork_id=m.artwork_id
    WHERE m.storefront_id=?
    ORDER BY ordering.position,m.id
    LIMIT ? OFFSET ?`).bind(storefront.id, PAGE_SIZE, (effective - 1) * PAGE_SIZE));
  const seoPreview = await seoPreviewRows(database, rows, storefront.id);
  if (seoPreview.available) {
    for (const row of rows) Object.assign(row, seoPreview.values.get(row.id) || {
      seo_membership_content_version: null,
      seo_membership_content_hash: null,
      seo_version: null,
      seo_hash: null,
      seo_title: null,
      meta_description: null,
      seo_source_kind: null,
      bound_seo_version: null,
      bound_seo_hash: null,
      binding_kind: null,
      binding_provenance: null
    });
  }
  const mediaByMembership = new Map();
  if (rows.length) {
    const placeholders = rows.map(() => '?').join(',');
    const media = await all(database.prepare(`SELECT mm.membership_id,mm.media_asset_id,mm.alt_text,mm.sort_order,mm.is_primary,
        mm.locale,mm.direction,mm.approval_ref,mm.content_version,a.mime_type,a.width,a.height,a.byte_size,a.state,a.source_kind
      FROM catalog_membership_media mm
      JOIN catalog_memberships m ON m.id=mm.membership_id
      JOIN catalog_media_assets a ON a.id=mm.media_asset_id AND a.artwork_id=m.artwork_id
      WHERE mm.membership_id IN (${placeholders})
        AND m.storefront_id=?
      ORDER BY mm.sort_order,mm.media_asset_id`).bind(...rows.map((row) => row.id), storefront.id));
    for (const item of media) {
      if (!mediaByMembership.has(item.membership_id)) mediaByMembership.set(item.membership_id, []);
      mediaByMembership.get(item.membership_id).push({
        asset_id: item.media_asset_id,
        alt: item.alt_text,
        position: item.sort_order,
        is_primary: item.is_primary === 1 || item.is_primary === true,
        locale: item.locale,
        direction: item.direction,
        approval_present: approvalPresent(item.approval_ref),
        content_version: item.content_version,
        mime_type: item.mime_type,
        width: item.width,
        height: item.height,
        byte_size: item.byte_size,
        state: item.state,
        source_kind: item.source_kind,
        display_url: privateDisplayUrl(item.media_asset_id)
      });
    }
  }
  const availableMediaByMembership = new Map();
  const editableRows = rows.filter((row) => previewAuthoringContext(row));
  if (editableRows.length) {
    const placeholders = editableRows.map(() => '?').join(',');
    const available = await all(database.prepare(`SELECT m.id AS membership_id,rp.asset_id,rp.alt_text,rp.position,rp.is_main,
        m.locale,m.direction
      FROM catalog_memberships m
      JOIN catalog_artwork_heads h
        ON h.artwork_id=m.artwork_id
        AND h.archived_at IS NULL
        AND h.published_revision_id IS NOT NULL
      JOIN catalog_artwork_revisions r
        ON r.id=h.published_revision_id
        AND r.artwork_id=m.artwork_id
      JOIN catalog_revision_photos rp ON rp.revision_id=r.id
      JOIN catalog_media_assets a
        ON a.id=rp.asset_id
        AND a.artwork_id=m.artwork_id
        AND a.state='ready'
      WHERE m.id IN (${placeholders})
        AND m.storefront_id=?
        AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
        AND NOT EXISTS (
          SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id
        )
      ORDER BY m.id,rp.position,rp.asset_id`).bind(
      ...editableRows.map((row) => row.id),
      storefront.id
    ));
    for (const item of available) {
      const displayUrl = privateAuthoringDisplayUrl(item.asset_id);
      if (!displayUrl) continue;
      if (!availableMediaByMembership.has(item.membership_id)) availableMediaByMembership.set(item.membership_id, []);
      availableMediaByMembership.get(item.membership_id).push({
        asset_id: item.asset_id,
        alt: item.alt_text,
        position: item.position,
        is_primary: item.is_main === 1 || item.is_main === true,
        locale: item.locale,
        direction: item.direction,
        display_url: displayUrl
      });
    }
  }
  const hydratedOrdering = await storefrontOrder(database, storefront.id);
  if (hydratedOrdering.version !== ordering.version || hydratedOrdering.membershipCount !== ordering.membershipCount) {
    throw new HttpError(503, 'Storefront membership order changed during preview');
  }
  return {
    storefront_slug: route.slug,
    storefront_key: route.storefront_key,
    owner_workflow_controls: true,
    order_version: ordering.version,
    page: effective,
    page_size: PAGE_SIZE,
    total: counts.all,
    pages,
    showing_from: counts.all ? (effective - 1) * PAGE_SIZE + 1 : 0,
    showing_to: Math.min(effective * PAGE_SIZE, counts.all),
    counts,
    empty_state: counts.all ? null : EMPTY_STATE,
    items: rows.map((row) => {
      const authoringContext = previewAuthoringContext(row);
      const lifecycleContext = previewLifecycleContext(row);
      const seoContext = seoPreview.available ? previewSeoContext(row) : null;
      const exactSeoHead = validSeoVersionRow(row)
        && row.seo_membership_content_version === row.content_version
        && row.seo_membership_content_hash === row.content_hash
        ;
      const seoBound = exactSeoBinding(row);
      const canonicalPath = route.slug === 'hebrew-jewish' ? '/jewish/artwork.html' : '/catholic/artwork.html';
      const canonical = new URL(canonicalPath, 'https://nyahsark.com');
      canonical.searchParams.set('id', row.storefront_slug);
      const media = mediaByMembership.get(row.id) || [];
      const primary = media.find((item) => item.is_primary) || null;
      return {
        stable_id: row.stable_id,
        store_position: row.storefront_position + 1,
        storefront_slug: row.storefront_slug,
        public_title: row.public_title,
        public_description: row.public_description,
        taxonomy_label: row.taxonomy_label,
        publication_state: row.publication_state,
        offered_for_sale: row.offered_for_sale === 1 || row.offered_for_sale === true,
        locale: row.locale,
        direction: row.direction,
        content_version: row.content_version,
        approval_present: approvalPresent(row.approval_ref),
        command_context: previewCommandContext(row, {seoSchema: seoPreview.available}),
        authoring_context: authoringContext,
        seo_context: seoContext,
        seo_snapshot: exactSeoHead ? {
          seo_title: row.seo_title,
          meta_description: row.meta_description,
          seo_version: row.seo_version,
          seo_hash: row.seo_hash,
          membership_content_version: row.seo_membership_content_version,
          membership_content_hash: row.seo_membership_content_hash
        } : null,
        seo_binding: seoBound ? {
          kind: row.binding_kind,
          seo_version: row.bound_seo_version
        } : null,
        seo_readiness: seoPreview.available ? {
          editable: Boolean(seoContext),
          ready: exactSeoHead,
          ready_for_review: exactSeoHead && row.seo_source_kind === 'OWNER_AUTHORED' && !seoBound,
          bound: seoBound,
          matches_membership_content: exactSeoHead
        } : null,
        canonical_url: canonical.href,
        social_preview: exactSeoHead ? {
          title: row.seo_title,
          description: row.meta_description,
          image_url: primary?.display_url || null
        } : null,
        lifecycle_context: lifecycleContext,
        restore_destination: lifecycleContext && row.publication_state === 'ARCHIVED'
          ? (row.is_bound === 1 ? 'UNPUBLISHED' : 'DRAFT')
          : null,
        media,
        available_media: authoringContext ? (availableMediaByMembership.get(row.id) || []) : []
      };
    })
  };
}
