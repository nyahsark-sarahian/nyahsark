import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const SLUG_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

function invalid(message) {
  throw new HttpError(400, message);
}

function storefrontIdForKey(storefrontKey) {
  if (storefrontKey === 'CATHOLIC_CHRISTIAN') return CATHOLIC_STOREFRONT_ID;
  if (storefrontKey === 'HEBREW_JEWISH') return HEBREW_STOREFRONT_ID;
  invalid('Storefront key is invalid');
}

export async function getStorefrontProductPresentation(database, {storefrontKey, slug}) {
  if (!database?.prepare) throw new HttpError(503, 'Product presentation is temporarily unavailable');
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) throw new HttpError(404, 'Product not found');
  const storefrontId = storefrontIdForKey(storefrontKey);
  const membership = await database.prepare(
    `SELECT m.id,m.storefront_slug,m.public_title,m.public_description,m.taxonomy_label,
            m.publication_state,m.offered_for_sale,m.content_version,m.content_hash,
            r.width_eighths,r.height_eighths,r.base_price_cents,r.snapshot_json,
            i.physical_stock,i.reserved_stock
     FROM catalog_memberships m
     JOIN catalog_artworks a ON a.id=m.artwork_id
     JOIN catalog_artwork_heads h ON h.artwork_id=a.id AND h.archived_at IS NULL
     JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
     LEFT JOIN catalog_inventory i ON i.artwork_id=a.id
     WHERE m.storefront_id=? AND m.storefront_slug=? AND m.publication_state='PUBLISHED'
     LIMIT 1`
  ).bind(storefrontId, slug).first();
  if (!membership) throw new HttpError(404, 'Product not found');

  const mediaRows = await database.prepare(
    `SELECT mm.is_primary,mm.alt_text,mm.sort_order,ma.legacy_path,ma.state,mo.object_key
     FROM catalog_membership_media mm
     JOIN catalog_media_assets ma ON ma.id=mm.media_asset_id
     LEFT JOIN catalog_media_objects mo ON mo.asset_id=ma.id AND mo.role='display'
     WHERE mm.membership_id=?
     ORDER BY mm.is_primary DESC, mm.sort_order, mm.id`
  ).bind(membership.id).all();
  const gallery = (mediaRows?.results || []).map((row) => ({
    role: row.is_primary === 1 ? 'PRIMARY' : 'ADDITIONAL',
    object_key: row.object_key || row.legacy_path || null,
    alt_text: row.alt_text || membership.public_title,
    missing: row.state !== 'ready' || !(row.object_key || row.legacy_path)
  }));
  if (gallery.length === 0) {
    gallery.push({
      role: 'PLACEHOLDER',
      object_key: null,
      alt_text: `${membership.public_title} image unavailable`,
      missing: true
    });
  }

  const policy = await database.prepare(
    `SELECT stock_policy,lead_time_days_estimate
     FROM commerce_membership_stock_policies WHERE membership_id=?`
  ).bind(membership.id).first();

  let snapshot = {};
  try { snapshot = JSON.parse(membership.snapshot_json || '{}'); } catch { snapshot = {}; }
  const available = membership.physical_stock == null
    ? null
    : Math.max(0, membership.physical_stock - (membership.reserved_stock || 0));

  return {
    storefront_key: storefrontKey,
    membership_id: membership.id,
    slug: membership.storefront_slug,
    title: membership.public_title,
    description: membership.public_description,
    taxonomy_label: membership.taxonomy_label,
    gallery,
    specifications: {
      width_eighths: membership.width_eighths,
      height_eighths: membership.height_eighths,
      material: typeof snapshot.material === 'string' ? snapshot.material : null,
      edition: typeof snapshot.edition === 'string' ? snapshot.edition : null,
      base_price_cents: membership.base_price_cents,
      stock_available: available,
      stock_policy: policy?.stock_policy || (available == null ? 'QUOTE_REQUIRED' : 'STOCKED'),
      lead_time_days_estimate: policy?.lead_time_days_estimate ?? null,
      lead_time_guaranteed: false
    },
    offered_for_sale: membership.offered_for_sale === 1,
    content_version: membership.content_version
  };
}
