CREATE TABLE IF NOT EXISTS commerce_apparel_options(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 option_code TEXT NOT NULL CHECK(length(option_code) BETWEEN 2 AND 64 AND option_code GLOB '[A-Za-z0-9][A-Za-z0-9_-]*'),
 size_code TEXT NOT NULL CHECK(length(size_code) BETWEEN 1 AND 16),
 color_code TEXT NOT NULL CHECK(length(color_code) BETWEEN 1 AND 32),
 label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
 enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 UNIQUE(option_code),
 UNIQUE(size_code,color_code)
);

CREATE TABLE IF NOT EXISTS commerce_apparel_option_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('UPSERT_APPAREL_OPTION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS commerce_apparel_option_command_immutable_update
BEFORE UPDATE ON commerce_apparel_option_commands
BEGIN
  SELECT RAISE(ABORT,'APPAREL_OPTION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS commerce_apparel_option_command_immutable_delete
BEFORE DELETE ON commerce_apparel_option_commands
BEGIN
  SELECT RAISE(ABORT,'APPAREL_OPTION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS commerce_apparel_option_enabled
ON commerce_apparel_options(enabled,size_code,color_code);

CREATE INDEX IF NOT EXISTS commerce_apparel_option_schema_v1
ON commerce_apparel_options(option_code);
