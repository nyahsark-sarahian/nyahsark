-- SRC-05-F024: publish approved artisan catalog products and sandbox order bridge.
-- Expands bridge command actions; never stores disability, assessment, or inferred faith.

CREATE TABLE IF NOT EXISTS artisan_catalog_bridge_commands_v2(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 artifact_id TEXT NOT NULL REFERENCES artisan_artifacts(id) ON DELETE RESTRICT,
 publication_id TEXT REFERENCES artisan_catalog_publications(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_ARTIFACT','CREATE_PUBLICATION',
  'CLEAR_RIGHTS','ADVANCE_PUBLICATION','CREATE_SANDBOX_ORDER'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

INSERT OR IGNORE INTO artisan_catalog_bridge_commands_v2(
 id,artifact_id,publication_id,request_id,request_hash,action,result_json,created_at
)
SELECT id,artifact_id,publication_id,request_id,request_hash,action,result_json,created_at
FROM artisan_catalog_bridge_commands;

DROP TRIGGER IF EXISTS artisan_catalog_bridge_command_immutable_update;
DROP TRIGGER IF EXISTS artisan_catalog_bridge_command_immutable_delete;
DROP TABLE IF EXISTS artisan_catalog_bridge_commands;
ALTER TABLE artisan_catalog_bridge_commands_v2 RENAME TO artisan_catalog_bridge_commands;

CREATE TRIGGER IF NOT EXISTS artisan_catalog_bridge_command_immutable_update
BEFORE UPDATE ON artisan_catalog_bridge_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_CATALOG_BRIDGE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_catalog_bridge_command_immutable_delete
BEFORE DELETE ON artisan_catalog_bridge_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_CATALOG_BRIDGE_COMMAND_IMMUTABLE');
END;

CREATE TABLE IF NOT EXISTS artisan_catalog_sandbox_orders(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 publication_id TEXT NOT NULL REFERENCES artisan_catalog_publications(id) ON DELETE RESTRICT,
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 order_ref TEXT NOT NULL CHECK(length(order_ref) BETWEEN 8 AND 80),
 status TEXT NOT NULL CHECK(status IN ('SANDBOX_PREPARED','SANDBOX_COMPLETE')),
 amount_cents INTEGER NOT NULL CHECK(typeof(amount_cents)='integer' AND amount_cents BETWEEN 1 AND 100000000),
 live_charge_executed INTEGER NOT NULL DEFAULT 0 CHECK(live_charge_executed=0),
 disability_exposed INTEGER NOT NULL DEFAULT 0 CHECK(disability_exposed=0),
 faith_inferred INTEGER NOT NULL DEFAULT 0 CHECK(faith_inferred=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(order_ref)
);

CREATE INDEX IF NOT EXISTS artisan_catalog_sandbox_order_publication
ON artisan_catalog_sandbox_orders(publication_id,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_catalog_publish_schema_v1
ON artisan_catalog_sandbox_orders(storefront_key,status);
