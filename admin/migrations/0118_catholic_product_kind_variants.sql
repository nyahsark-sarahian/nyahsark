CREATE TABLE IF NOT EXISTS catalog_product_kind_variants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 kind_code TEXT NOT NULL REFERENCES catalog_product_kinds(kind_code) ON DELETE RESTRICT,
 variant_code TEXT NOT NULL CHECK(length(variant_code) BETWEEN 2 AND 64 AND variant_code GLOB '[A-Za-z0-9][A-Za-z0-9_-]*'),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
 size_label TEXT CHECK(size_label IS NULL OR length(size_label) BETWEEN 1 AND 80),
 material_label TEXT CHECK(material_label IS NULL OR length(material_label) BETWEEN 1 AND 80),
 sku_descriptor TEXT NOT NULL CHECK(length(sku_descriptor) BETWEEN 2 AND 80),
 enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(kind_code,variant_code),
 CHECK(kind_code IN ('REPRODUCTION_PRINT','STATUE_DEVOTIONAL','ROSARY','JEWELRY'))
);

CREATE TABLE IF NOT EXISTS catalog_product_kind_variant_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('UPSERT_KIND_VARIANT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS catalog_product_kind_variant_command_immutable_update
BEFORE UPDATE ON catalog_product_kind_variant_commands
BEGIN
  SELECT RAISE(ABORT,'CATALOG_PRODUCT_KIND_VARIANT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_product_kind_variant_command_immutable_delete
BEFORE DELETE ON catalog_product_kind_variant_commands
BEGIN
  SELECT RAISE(ABORT,'CATALOG_PRODUCT_KIND_VARIANT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS catalog_product_kind_variant_requires_support
BEFORE INSERT ON catalog_product_kind_variants
BEGIN
  SELECT CASE
    WHEN NOT EXISTS (
      SELECT 1 FROM catalog_product_kinds k
      WHERE k.kind_code=NEW.kind_code AND k.supports_variants=1 AND k.faith_scope='CATHOLIC'
    ) THEN RAISE(ABORT,'PRODUCT_KIND_VARIANTS_UNSUPPORTED')
  END;
END;

CREATE INDEX IF NOT EXISTS catalog_product_kind_variant_kind
ON catalog_product_kind_variants(kind_code,enabled);

CREATE INDEX IF NOT EXISTS catalog_product_kind_variant_schema_v1
ON catalog_product_kind_variants(kind_code,variant_code);
