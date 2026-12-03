CREATE TABLE IF NOT EXISTS commerce_storefronts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_key TEXT NOT NULL UNIQUE CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 canonical_base TEXT NOT NULL UNIQUE CHECK(canonical_base IN ('/catholic','/jewish')),
 status TEXT NOT NULL CHECK(status IN ('unpublished','ready','maintenance')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 feature_flag TEXT CHECK(feature_flag IS NULL OR length(feature_flag) BETWEEN 1 AND 80),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK((storefront_key='CATHOLIC_CHRISTIAN' AND canonical_base='/catholic') OR (storefront_key='HEBREW_JEWISH' AND canonical_base='/jewish'))
);

INSERT OR IGNORE INTO commerce_storefronts(id,storefront_key,canonical_base,status,content_version) VALUES
('00000000-0000-5100-8000-000000000001','CATHOLIC_CHRISTIAN','/catholic','unpublished',1),
('00000000-0000-5100-8000-000000000002','HEBREW_JEWISH','/jewish','unpublished',1);

CREATE TABLE IF NOT EXISTS catalog_memberships(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artwork_id TEXT NOT NULL REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 storefront_slug TEXT NOT NULL CHECK(length(storefront_slug) BETWEEN 1 AND 80),
 public_title TEXT NOT NULL CHECK(length(public_title) BETWEEN 1 AND 160),
 public_description TEXT NOT NULL DEFAULT '' CHECK(length(public_description)<=10000),
 taxonomy_label TEXT CHECK(taxonomy_label IS NULL OR length(taxonomy_label) BETWEEN 1 AND 100),
 publication_state TEXT NOT NULL CHECK(publication_state IN ('DRAFT','CONTENT_REVIEW','APPROVED','CHANGES_REQUIRED','REJECTED','CATALOG_APPROVED','PUBLISHED','UNPUBLISHED','ARCHIVED')),
 offered_for_sale INTEGER NOT NULL CHECK(offered_for_sale IN (0,1)),
 locale TEXT NOT NULL DEFAULT 'en' CHECK(length(locale) BETWEEN 2 AND 16),
 direction TEXT NOT NULL DEFAULT 'ltr' CHECK(direction IN ('ltr','rtl')),
 approval_ref TEXT CHECK(approval_ref IS NULL OR length(approval_ref) BETWEEN 8 AND 160),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64),
 published_at INTEGER,
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(artwork_id,storefront_id),
 UNIQUE(storefront_id,storefront_slug)
);

CREATE TABLE IF NOT EXISTS catalog_membership_media(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 media_asset_id TEXT NOT NULL REFERENCES catalog_media_assets(id) ON DELETE RESTRICT,
 alt_text TEXT NOT NULL DEFAULT '' CHECK(length(alt_text)<=500),
 locale TEXT NOT NULL DEFAULT 'en' CHECK(length(locale) BETWEEN 2 AND 16),
 direction TEXT NOT NULL DEFAULT 'ltr' CHECK(direction IN ('ltr','rtl')),
 sort_order INTEGER NOT NULL CHECK(typeof(sort_order)='integer' AND sort_order BETWEEN 0 AND 3),
 is_primary INTEGER NOT NULL CHECK(is_primary IN (0,1)),
 approval_ref TEXT CHECK(approval_ref IS NULL OR length(approval_ref) BETWEEN 8 AND 160),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(membership_id,media_asset_id),
 UNIQUE(membership_id,sort_order)
);

CREATE TABLE IF NOT EXISTS catalog_membership_review_queue(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artwork_id TEXT NOT NULL REFERENCES catalog_artworks(id) ON DELETE RESTRICT,
 reason TEXT NOT NULL CHECK(reason IN ('unverified','integrity')),
 details_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(details_json)),
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved')),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(artwork_id,reason)
);

CREATE TABLE IF NOT EXISTS catalog_storefront_categories(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 slug TEXT NOT NULL CHECK(length(slug) BETWEEN 1 AND 80),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 160),
 locale TEXT NOT NULL DEFAULT 'en' CHECK(length(locale) BETWEEN 2 AND 16),
 direction TEXT NOT NULL DEFAULT 'ltr' CHECK(direction IN ('ltr','rtl')),
 approval_ref TEXT CHECK(approval_ref IS NULL OR length(approval_ref) BETWEEN 8 AND 160),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(storefront_id,slug)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 160),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 permission TEXT NOT NULL CHECK(permission IN ('catalog_editor','content_reviewer')),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject,storefront_id,permission)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_carts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 owner_key TEXT NOT NULL CHECK(length(owner_key) BETWEEN 8 AND 160),
 status TEXT NOT NULL CHECK(status IN ('active','checked_out','expired')),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS commerce_storefront_cart_lines(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 cart_id TEXT NOT NULL REFERENCES commerce_storefront_carts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 99),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(cart_id,membership_id)
);

CREATE TABLE IF NOT EXISTS commerce_storefront_quotes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 membership_id TEXT NOT NULL REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('draft','expired','accepted')),
 price_cents INTEGER CHECK(price_cents IS NULL OR (typeof(price_cents)='integer' AND price_cents>=0)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_context_bindings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 resource_type TEXT NOT NULL CHECK(resource_type IN ('quote','order','support_case')),
 resource_id TEXT NOT NULL CHECK(length(resource_id) BETWEEN 8 AND 120),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(resource_type,resource_id)
);

CREATE INDEX IF NOT EXISTS catalog_membership_publication ON catalog_memberships(storefront_id,publication_state,storefront_slug);
CREATE UNIQUE INDEX IF NOT EXISTS catalog_membership_one_primary ON catalog_membership_media(membership_id) WHERE is_primary=1;
CREATE UNIQUE INDEX IF NOT EXISTS commerce_cart_one_active ON commerce_storefront_carts(storefront_id,owner_key) WHERE status='active';
CREATE INDEX IF NOT EXISTS catalog_review_queue_open ON catalog_membership_review_queue(status,reason);

CREATE TRIGGER IF NOT EXISTS commerce_hebrew_membership_requires_approval
BEFORE INSERT ON catalog_memberships
WHEN NEW.storefront_id=(SELECT id FROM commerce_storefronts WHERE storefront_key='HEBREW_JEWISH')
 AND (NEW.approval_ref IS NULL OR length(trim(NEW.approval_ref))<8)
BEGIN
SELECT RAISE(ABORT,'HEBREW_MEMBERSHIP_UNAPPROVED');
END;

CREATE TRIGGER IF NOT EXISTS commerce_hebrew_category_requires_approval
BEFORE INSERT ON catalog_storefront_categories
WHEN NEW.storefront_id=(SELECT id FROM commerce_storefronts WHERE storefront_key='HEBREW_JEWISH')
 AND (NEW.approval_ref IS NULL OR length(trim(NEW.approval_ref))<8)
BEGIN
SELECT RAISE(ABORT,'HEBREW_CATEGORY_UNAPPROVED');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_storefront_immutable
BEFORE UPDATE OF storefront_id ON catalog_memberships
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_STOREFRONT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_media_owner
BEFORE INSERT ON catalog_membership_media
WHEN NOT EXISTS (
 SELECT 1 FROM catalog_memberships m
 JOIN catalog_media_assets a ON a.id=NEW.media_asset_id AND a.artwork_id=m.artwork_id
 WHERE m.id=NEW.membership_id
)
BEGIN
SELECT RAISE(ABORT,'MEMBERSHIP_MEDIA_OWNER');
END;

CREATE TRIGGER IF NOT EXISTS commerce_cart_line_same_storefront
BEFORE INSERT ON commerce_storefront_cart_lines
WHEN EXISTS (
 SELECT 1 FROM commerce_storefront_carts c
 JOIN catalog_memberships m ON m.id=NEW.membership_id
 WHERE c.id=NEW.cart_id AND c.storefront_id<>m.storefront_id
)
BEGIN
SELECT RAISE(ABORT,'CROSS_STORE_CART_LINE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_quote_same_storefront
BEFORE INSERT ON commerce_storefront_quotes
WHEN EXISTS (
 SELECT 1 FROM catalog_memberships m
 WHERE m.id=NEW.membership_id AND m.storefront_id<>NEW.storefront_id
)
BEGIN
SELECT RAISE(ABORT,'CROSS_STORE_QUOTE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_context_storefront_immutable
BEFORE UPDATE OF storefront_id ON commerce_context_bindings
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_context_retained
BEFORE DELETE ON commerce_context_bindings
BEGIN
SELECT RAISE(ABORT,'STOREFRONT_CONTEXT_RETAINED');
END;
