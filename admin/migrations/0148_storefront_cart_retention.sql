-- COM-05 residual: per-storefront abandoned-cart expiration retention.
-- Marks only the named storefront. Never merges or discards the other cart.
-- Cart base rows stay immutable/retained; retention marks record TTL expiry.

CREATE TABLE IF NOT EXISTS commerce_cart_retention_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 as_of INTEGER NOT NULL CHECK(typeof(as_of)='integer' AND as_of>=0),
 expired_count INTEGER NOT NULL CHECK(typeof(expired_count)='integer' AND expired_count>=0),
 other_storefront_touched INTEGER NOT NULL DEFAULT 0 CHECK(other_storefront_touched=0),
 rows_deleted INTEGER NOT NULL DEFAULT 0 CHECK(rows_deleted=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS commerce_cart_retention_marks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 run_id TEXT NOT NULL REFERENCES commerce_cart_retention_runs(id) ON DELETE RESTRICT,
 cart_id TEXT NOT NULL REFERENCES commerce_storefront_carts(id) ON DELETE RESTRICT,
 storefront_id TEXT NOT NULL REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 as_of INTEGER NOT NULL CHECK(typeof(as_of)='integer' AND as_of>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(cart_id)
);

CREATE TABLE IF NOT EXISTS commerce_cart_retention_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('EXPIRE_ABANDONED')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_cart_retention_command_immutable_update
BEFORE UPDATE ON commerce_cart_retention_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CART_RETENTION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_cart_retention_command_immutable_delete
BEFORE DELETE ON commerce_cart_retention_commands
BEGIN
  SELECT RAISE(ABORT,'COMMERCE_CART_RETENTION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_cart_retention_run_storefront
ON commerce_cart_retention_runs(storefront_id,created_at DESC);

CREATE INDEX IF NOT EXISTS commerce_cart_retention_mark_storefront
ON commerce_cart_retention_marks(storefront_id,as_of DESC);

CREATE INDEX IF NOT EXISTS commerce_cart_retention_schema_v1
ON commerce_cart_retention_runs(id);
