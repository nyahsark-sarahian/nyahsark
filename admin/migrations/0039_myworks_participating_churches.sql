CREATE TABLE IF NOT EXISTS myworks_participating_churches(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 200),
 city TEXT NOT NULL CHECK(length(city) BETWEEN 1 AND 120),
 region TEXT NOT NULL CHECK(length(region) BETWEEN 1 AND 120),
 country_code TEXT NOT NULL CHECK(length(country_code)=2 AND country_code NOT GLOB '*[^A-Z]*'),
 directory_status TEXT NOT NULL CHECK(directory_status IN ('UNVERIFIED','DIRECTORY_VERIFIED','SUSPENDED')),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 source_as_of INTEGER NOT NULL CHECK(typeof(source_as_of)='integer' AND source_as_of>=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_participating_church_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 church_id TEXT NOT NULL REFERENCES myworks_participating_churches(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE_STATUS')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_participating_church_command_immutable_update
BEFORE UPDATE ON myworks_participating_church_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PARTICIPATING_CHURCH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_participating_church_command_immutable_delete
BEFORE DELETE ON myworks_participating_church_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PARTICIPATING_CHURCH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS myworks_participating_church_directory
ON myworks_participating_churches(directory_status,country_code,city,display_name);

CREATE INDEX IF NOT EXISTS myworks_participating_church_schema_v1
ON myworks_participating_churches(id);
