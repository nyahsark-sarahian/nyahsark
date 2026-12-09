CREATE TABLE IF NOT EXISTS catalog_product_kinds(
 kind_code TEXT PRIMARY KEY CHECK(kind_code IN (
  'ORIGINAL_PAINTING','REPRODUCTION_PRINT','STATUE_DEVOTIONAL','ROSARY','JEWELRY'
 )),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 80),
 supports_unique_stock INTEGER NOT NULL CHECK(supports_unique_stock IN (0,1)),
 supports_variants INTEGER NOT NULL CHECK(supports_variants IN (0,1)),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

INSERT OR IGNORE INTO catalog_product_kinds(kind_code,label,supports_unique_stock,supports_variants,faith_scope) VALUES
 ('ORIGINAL_PAINTING','Original painting',1,0,'CATHOLIC'),
 ('REPRODUCTION_PRINT','Reproduction or canvas print',0,1,'CATHOLIC'),
 ('STATUE_DEVOTIONAL','Statue or devotional object',0,1,'CATHOLIC'),
 ('ROSARY','Rosary',0,1,'CATHOLIC'),
 ('JEWELRY','Religious jewelry',0,1,'CATHOLIC');

CREATE TABLE IF NOT EXISTS catalog_membership_product_kinds(
 membership_id TEXT PRIMARY KEY REFERENCES catalog_memberships(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 kind_code TEXT NOT NULL REFERENCES catalog_product_kinds(kind_code) ON DELETE RESTRICT,
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(storefront_id='00000000-0000-5100-8000-000000000001')
);

CREATE TABLE IF NOT EXISTS catalog_product_kind_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('ASSIGN_MEMBERSHIP_KIND')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS catalog_product_kind_command_immutable_update
BEFORE UPDATE ON catalog_product_kind_commands
BEGIN
  SELECT RAISE(ABORT,'CATALOG_PRODUCT_KIND_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_product_kind_command_immutable_delete
BEFORE DELETE ON catalog_product_kind_commands
BEGIN
  SELECT RAISE(ABORT,'CATALOG_PRODUCT_KIND_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_membership_product_kind_catholic_only
BEFORE INSERT ON catalog_membership_product_kinds
BEGIN
  SELECT CASE
    WHEN NEW.storefront_id <> '00000000-0000-5100-8000-000000000001'
      THEN RAISE(ABORT,'PRODUCT_KIND_CATHOLIC_ONLY')
  END;
END;

CREATE INDEX IF NOT EXISTS catalog_membership_product_kind_code
ON catalog_membership_product_kinds(kind_code,storefront_id);

CREATE INDEX IF NOT EXISTS catalog_product_kind_schema_v1
ON catalog_product_kinds(kind_code);
