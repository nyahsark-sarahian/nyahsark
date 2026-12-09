CREATE TABLE IF NOT EXISTS parish_service_categories(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_code TEXT NOT NULL UNIQUE CHECK(length(public_code) BETWEEN 2 AND 40 AND public_code NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 parent_id TEXT REFERENCES parish_service_categories(id) ON DELETE RESTRICT,
 sort_order INTEGER NOT NULL CHECK(typeof(sort_order)='integer' AND sort_order>=1 AND sort_order<=1000),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','RETIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_service_category_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 category_id TEXT NOT NULL REFERENCES parish_service_categories(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_service_category_command_immutable_update
BEFORE UPDATE ON parish_service_category_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_SERVICE_CATEGORY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_service_category_command_immutable_delete
BEFORE DELETE ON parish_service_category_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_SERVICE_CATEGORY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_service_category_tree
ON parish_service_categories(parent_id,sort_order,status);

CREATE INDEX IF NOT EXISTS parish_service_category_schema_v1
ON parish_service_categories(id);
