-- BE-COM-SHELL-01: Dual-storefront catalog list-shell projections (v5).
-- Immutable storefront context. Empty Hebrew catalog is honest. No cart merge/discard.
-- Does not invent merchandise. Proposed Hebrew/Yiddish copy stays unapproved for production.

CREATE TABLE IF NOT EXISTS storefront_list_shell_projections(
 storefront_id TEXT PRIMARY KEY REFERENCES commerce_storefronts(id) ON DELETE RESTRICT,
 storefront_key TEXT NOT NULL CHECK(storefront_key IN ('CATHOLIC_CHRISTIAN','HEBREW_JEWISH')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','WITHDRAWN')),
 empty_catalog_allowed INTEGER NOT NULL DEFAULT 1 CHECK(empty_catalog_allowed IN (0,1)),
 cart_merge_forbidden INTEGER NOT NULL DEFAULT 1 CHECK(cart_merge_forbidden=1),
 other_cart_preserved INTEGER NOT NULL DEFAULT 1 CHECK(other_cart_preserved=1),
 invent_inventory_forbidden INTEGER NOT NULL DEFAULT 1 CHECK(invent_inventory_forbidden=1),
 proposed_copy_production_approved INTEGER NOT NULL DEFAULT 0 CHECK(proposed_copy_production_approved=0),
 locale_note TEXT NOT NULL CHECK(length(locale_note) BETWEEN 1 AND 240),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(storefront_key)
);

CREATE TABLE IF NOT EXISTS storefront_list_shell_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_SHELL','WITHDRAW_SHELL','GET_SHELL')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS storefront_list_shell_command_immutable_update
BEFORE UPDATE ON storefront_list_shell_commands
BEGIN
  SELECT RAISE(ABORT,'STOREFRONT_LIST_SHELL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS storefront_list_shell_command_immutable_delete
BEFORE DELETE ON storefront_list_shell_commands
BEGIN
  SELECT RAISE(ABORT,'STOREFRONT_LIST_SHELL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS storefront_list_shell_status
ON storefront_list_shell_projections(status,storefront_key);

CREATE INDEX IF NOT EXISTS storefront_list_shell_schema_v1
ON storefront_list_shell_projections(storefront_id);
