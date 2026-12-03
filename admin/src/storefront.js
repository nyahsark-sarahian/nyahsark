export const CATHOLIC_STOREFRONT_ID = '00000000-0000-5100-8000-000000000001';
export const HEBREW_STOREFRONT_ID = '00000000-0000-5100-8000-000000000002';
export const STOREFRONT_KEYS = Object.freeze(['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH']);
export const STOREFRONT_PERMISSIONS = Object.freeze(['catalog_editor', 'content_reviewer']);

const one = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

function deny(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

export async function assertStorefrontGrant(database, accountSubject, storefrontKey, permission) {
  if (!STOREFRONT_KEYS.includes(storefrontKey) || !STOREFRONT_PERMISSIONS.includes(permission)) throw deny('STOREFRONT_GRANT_DENIED');
  const grant = await one(database.prepare(`SELECT g.id
    FROM commerce_storefront_grants g
    JOIN commerce_storefronts s ON s.id=g.storefront_id
    WHERE g.account_subject=? AND s.storefront_key=? AND g.permission=?`).bind(accountSubject, storefrontKey, permission));
  if (!grant) throw deny('STOREFRONT_GRANT_DENIED');
  return true;
}

export async function listStorefrontMemberships(database, storefrontKey) {
  if (!STOREFRONT_KEYS.includes(storefrontKey)) throw deny('STOREFRONT_GRANT_DENIED');
  return all(database.prepare(`SELECT a.stable_id,m.storefront_slug,m.public_title,m.publication_state,m.offered_for_sale,m.approval_ref,m.content_hash
    FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id
    JOIN catalog_artworks a ON a.id=m.artwork_id
    WHERE s.storefront_key=?
    ORDER BY m.storefront_slug`).bind(storefrontKey));
}

export async function findStorefrontMembership(database, storefrontKey, slug) {
  if (!STOREFRONT_KEYS.includes(storefrontKey)) throw deny('STOREFRONT_GRANT_DENIED');
  return one(database.prepare(`SELECT a.stable_id,m.storefront_slug,m.public_title,m.publication_state,m.offered_for_sale
    FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id
    JOIN catalog_artworks a ON a.id=m.artwork_id
    WHERE s.storefront_key=? AND m.storefront_slug=?`).bind(storefrontKey, slug)) ?? null;
}
