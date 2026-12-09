import {createHash} from 'node:crypto';
import {LEGACY_BASELINE} from './baseline.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ACTOR = 'system:storefront-backfill';
const APPROVAL_REF = 'legacy-catholic-baseline-v1';
export const VERIFIED_STABLE_IDS = Object.freeze(LEGACY_BASELINE.map((item) => item.id));
const verifiedIds = new Set(VERIFIED_STABLE_IDS);

const one = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

function contentHash(row, publicationState) {
  return createHash('sha256').update([
    row.stable_id,
    publicationState,
    '0',
    row.title,
    row.description || '',
    row.category || ''
  ].join('\u001f'), 'utf8').digest('hex');
}

function classify(row) {
  if (!verifiedIds.has(row.stable_id)) return {action: 'queue', reason: 'unverified', problems: ['not_in_verified_baseline']};
  const problems = [];
  if (!row.published_revision_id) problems.push('missing_published_revision');
  if (row.source !== 'legacy_public') problems.push('not_legacy_public');
  if (Number(row.offered_for_sale) !== 0) problems.push('not_display_only');
  if (row.base_price_cents != null) problems.push('priced');
  if (!row.title || !String(row.title).trim()) problems.push('missing_title');
  if (Number(row.photo_count) < 1) problems.push('missing_photo');
  if (problems.length) return {action: 'queue', reason: 'integrity', problems};
  return {action: 'assign', publication_state: row.archived_at == null ? 'PUBLISHED' : 'ARCHIVED'};
}

async function insertMembership(database, row, publicationState) {
  const hash = contentHash(row, publicationState);
  const membershipId = `mc${row.artwork_id}`;
  if (membershipId.length < 8 || membershipId.length > 80) throw new Error('Membership id is invalid');
  await database.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash,published_at
  ) VALUES(?,?,?,?,?,?,?,?,0,'en','ltr',?,1,?,?)`).bind(
    membershipId,
    row.artwork_id,
    CATHOLIC_STOREFRONT_ID,
    row.stable_id,
    String(row.title).slice(0, 160),
    String(row.description || '').slice(0, 10000),
    row.category || null,
    publicationState,
    APPROVAL_REF,
    hash,
    publicationState === 'PUBLISHED' || publicationState === 'ARCHIVED' ? row.published_at ?? null : null
  ).run();
  const photos = await all(database.prepare(`SELECT asset_id,position,is_main,alt_text
    FROM catalog_revision_photos WHERE revision_id=? ORDER BY position,asset_id`).bind(row.published_revision_id));
  const primaryIndex = Math.max(0, photos.findIndex((photo) => Number(photo.is_main) === 1));
  for (const [index, photo] of photos.entries()) {
    const mediaId = `mm${photo.asset_id}`;
    if (mediaId.length < 8 || mediaId.length > 80) throw new Error('Membership media id is invalid');
    await database.prepare(`INSERT INTO catalog_membership_media(
      id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,approval_ref,content_version
    ) VALUES(?,?,?,?, 'en','ltr',?,?,?,1)`).bind(
      mediaId,
      membershipId,
      photo.asset_id,
      String(photo.alt_text || '').slice(0, 500),
      photo.position,
      index === primaryIndex ? 1 : 0,
      APPROVAL_REF
    ).run();
  }
  await database.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json) VALUES(?,?,?,?)`).bind(
    row.artwork_id,
    ACTOR,
    'storefront_backfill',
    JSON.stringify({
      stable_id: row.stable_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      publication_state: publicationState,
      content_hash: hash
    })
  ).run();
  return {stable_id: row.stable_id, publication_state: publicationState, content_hash: hash};
}

async function assignVerifiedCatholicBaseline(database) {
  const storefront = await one(database.prepare(
    `SELECT id FROM commerce_storefronts WHERE id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND canonical_base='/catholic'`
  ).bind(CATHOLIC_STOREFRONT_ID));
  if (!storefront) throw new Error('Storefront schema is unavailable');
  const rows = await all(database.prepare(`SELECT a.id AS artwork_id,a.stable_id,h.archived_at,h.published_revision_id,
      r.title,r.description,r.category,r.offered_for_sale,r.base_price_cents,r.source,r.created_at AS published_at,
      (SELECT count(*) FROM catalog_revision_photos p WHERE p.revision_id=h.published_revision_id) AS photo_count
    FROM catalog_artworks a
    LEFT JOIN catalog_artwork_heads h ON h.artwork_id=a.id
    LEFT JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id
    LEFT JOIN catalog_store_order legacy_order ON legacy_order.artwork_id=a.id
    ORDER BY CASE WHEN legacy_order.position IS NULL THEN 1 ELSE 0 END,
      legacy_order.position,a.stable_id`));
  const seen = new Set();
  const assigned = [];
  const quarantined = [];
  const unchanged = [];
  for (const row of rows) {
    seen.add(row.stable_id);
    const decision = classify(row);
    if (decision.action === 'assign') {
      const existing = await one(database.prepare(
        `SELECT publication_state,content_hash FROM catalog_memberships WHERE artwork_id=? AND storefront_id=?`
      ).bind(row.artwork_id, CATHOLIC_STOREFRONT_ID));
      if (existing) {
        unchanged.push({stable_id: row.stable_id, publication_state: existing.publication_state, content_hash: existing.content_hash});
        continue;
      }
      assigned.push(await insertMembership(database, row, decision.publication_state));
      continue;
    }
    const queued = await one(database.prepare(
      `SELECT id FROM catalog_membership_review_queue WHERE artwork_id=? AND reason=?`
    ).bind(row.artwork_id, decision.reason));
    if (queued) {
      unchanged.push({stable_id: row.stable_id, reason: decision.reason});
      continue;
    }
    const queueId = `rq${decision.reason === 'integrity' ? 'i' : 'u'}${row.artwork_id}`;
    if (queueId.length < 8 || queueId.length > 80) throw new Error('Review queue id is invalid');
    await database.prepare(
      `INSERT INTO catalog_membership_review_queue(id,artwork_id,reason,details_json,status) VALUES(?,?,?,?, 'open')`
    ).bind(queueId, row.artwork_id, decision.reason, JSON.stringify({stable_id: row.stable_id, problems: decision.problems})).run();
    quarantined.push({stable_id: row.stable_id, reason: decision.reason, problems: decision.problems});
  }
  const memberships = await all(database.prepare(`SELECT a.stable_id,m.publication_state,m.content_hash
    FROM catalog_memberships m
    JOIN catalog_artworks a ON a.id=m.artwork_id
    WHERE m.storefront_id=?
    ORDER BY a.stable_id`).bind(CATHOLIC_STOREFRONT_ID));
  const hashesByState = {};
  for (const membership of memberships) {
    const bucket = hashesByState[membership.publication_state] || (hashesByState[membership.publication_state] = []);
    bucket.push({stable_id: membership.stable_id, content_hash: membership.content_hash});
  }
  const hebrew = await one(database.prepare(`SELECT count(*) AS n FROM catalog_memberships WHERE storefront_id=?`).bind(HEBREW_STOREFRONT_ID));
  return {
    assigned,
    quarantined,
    unchanged,
    missing_verified: VERIFIED_STABLE_IDS.filter((id) => !seen.has(id)),
    hashes_by_state: hashesByState,
    counts: {
      assigned: assigned.length,
      quarantined: quarantined.length,
      unchanged: unchanged.length,
      missing_verified: VERIFIED_STABLE_IDS.filter((id) => !seen.has(id)).length,
      catholic_memberships: memberships.length,
      hebrew_memberships: Number(hebrew?.n ?? 0)
    }
  };
}

export async function backfillCatholicStorefront(database, options = {}) {
  if (!database || typeof database.prepare !== 'function' || typeof database.exec !== 'function') throw new Error('Database is required');
  await database.exec('BEGIN IMMEDIATE');
  try {
    const report = await assignVerifiedCatholicBaseline(database);
    if (options.dryRun) {
      await database.exec('ROLLBACK');
      return {...report, dry_run: true};
    }
    await database.exec('COMMIT');
    return {...report, dry_run: false};
  } catch (error) {
    try { await database.exec('ROLLBACK'); } catch { /* already closed */ }
    throw error;
  }
}

export async function backfillCatholicPublicationBindings(database) {
  if (!database || typeof database.prepare !== 'function') throw new Error('Database is required');
  const verified = VERIFIED_STABLE_IDS.map(() => '?').join(',');
  const candidateJoins = `FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id AND s.storefront_key='CATHOLIC_CHRISTIAN'
    JOIN catalog_artworks a ON a.id=m.artwork_id
    JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id AND h.archived_at IS NULL AND h.published_revision_id IS NOT NULL
    JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id AND r.artwork_id=m.artwork_id`;
  const candidateWhere = `WHERE m.publication_state='PUBLISHED'
      AND m.approval_ref='legacy-catholic-baseline-v1'
      AND a.stable_id IN (${verified})
      AND EXISTS (
        SELECT 1 FROM catalog_audit_events e
        WHERE e.artwork_id=m.artwork_id
          AND e.actor='system:storefront-backfill'
          AND e.action='storefront_backfill'
          AND json_extract(e.details_json,'$.storefront_key')='CATHOLIC_CHRISTIAN'
          AND json_extract(e.details_json,'$.content_hash')=m.content_hash
      )`;
  const result = await database.prepare(`INSERT OR IGNORE INTO catalog_membership_revision_bindings(
      membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
      membership_content_version,membership_content_hash,approval_command_id,approved_at
    )
    SELECT m.id,m.storefront_id,h.published_revision_id,r.content_hash,
      m.content_version,m.content_hash,NULL,
      coalesce(m.published_at,m.updated_at,m.created_at)
    ${candidateJoins}
    ${candidateWhere}
      AND NOT EXISTS (
        SELECT 1 FROM catalog_membership_revision_bindings b
        WHERE b.membership_id=m.id AND b.membership_content_version=m.content_version
      )`).bind(...VERIFIED_STABLE_IDS).run();
  const mismatched = await all(database.prepare(`SELECT
      m.id AS membership_id,a.stable_id,m.content_version AS membership_content_version,
      b.storefront_id AS bound_storefront_id,m.storefront_id AS expected_storefront_id,
      b.artwork_revision_id AS bound_artwork_revision_id,h.published_revision_id AS expected_artwork_revision_id,
      b.artwork_revision_hash AS bound_artwork_revision_hash,r.content_hash AS expected_artwork_revision_hash,
      b.membership_content_hash AS bound_membership_content_hash,m.content_hash AS expected_membership_content_hash,
      b.approval_command_id
    ${candidateJoins}
    JOIN catalog_membership_revision_bindings b
      ON b.membership_id=m.id AND b.membership_content_version=m.content_version
    ${candidateWhere}
      AND (
        b.storefront_id<>m.storefront_id OR
        b.artwork_revision_id<>h.published_revision_id OR
        b.artwork_revision_hash<>r.content_hash OR
        b.membership_content_hash<>m.content_hash OR
        b.approval_command_id IS NOT NULL
      )
    ORDER BY a.stable_id,m.id`).bind(...VERIFIED_STABLE_IDS));
  return {
    inserted: Number(result?.meta?.changes ?? 0),
    mismatched,
    mismatch_count: mismatched.length
  };
}
