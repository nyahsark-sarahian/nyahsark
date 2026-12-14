-- BE-PA-01: versioned ten-category synthetic taxonomy (v5).
-- Labels are synthetic fixtures until authorized Church taxonomy is verified.
-- Live routing activation remains off.

CREATE TABLE IF NOT EXISTS parish_service_taxonomy_versions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 version_label TEXT NOT NULL CHECK(length(version_label) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','RETIRED')),
 live_routing_enabled INTEGER NOT NULL DEFAULT 0 CHECK(live_routing_enabled=0),
 synthetic_fixture INTEGER NOT NULL DEFAULT 1 CHECK(synthetic_fixture=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(version_label)
);

CREATE TABLE IF NOT EXISTS parish_service_taxonomy_categories(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 taxonomy_version_id TEXT NOT NULL REFERENCES parish_service_taxonomy_versions(id) ON DELETE RESTRICT,
 stable_code TEXT NOT NULL CHECK(length(stable_code) BETWEEN 2 AND 40 AND stable_code NOT GLOB '*[^A-Z0-9_]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 120),
 sort_order INTEGER NOT NULL CHECK(typeof(sort_order)='integer' AND sort_order BETWEEN 1 AND 10),
 intake_schema_json TEXT NOT NULL CHECK(json_valid(intake_schema_json) AND length(intake_schema_json)<=2000),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(taxonomy_version_id,stable_code),
 UNIQUE(taxonomy_version_id,sort_order)
);

CREATE TABLE IF NOT EXISTS parish_taxonomy_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_TAXONOMY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_command_immutable_update
BEFORE UPDATE ON parish_taxonomy_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_command_immutable_delete
BEFORE DELETE ON parish_taxonomy_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_taxonomy_version_status
ON parish_service_taxonomy_versions(status,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_taxonomy_category_version
ON parish_service_taxonomy_categories(taxonomy_version_id,sort_order);

CREATE INDEX IF NOT EXISTS parish_assistance_taxonomy_schema_v1
ON parish_service_taxonomy_versions(id);
