CREATE TABLE IF NOT EXISTS offertory_parishes(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 200),
 city TEXT NOT NULL CHECK(length(city) BETWEEN 1 AND 120),
 region TEXT NOT NULL CHECK(length(region) BETWEEN 1 AND 120),
 country_code TEXT NOT NULL CHECK(length(country_code)=2 AND country_code NOT GLOB '*[^A-Z]*'),
 directory_status TEXT NOT NULL CHECK(directory_status IN ('UNVERIFIED','DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE','SUSPENDED')),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 source_as_of INTEGER NOT NULL CHECK(typeof(source_as_of)='integer' AND source_as_of>=0),
 giving_eligible INTEGER NOT NULL DEFAULT 0 CHECK(giving_eligible IN (0,1)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(giving_eligible=0 OR directory_status IN ('GIVING_ELIGIBLE'))
);

CREATE TABLE IF NOT EXISTS offertory_parish_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','UPDATE_STATUS')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_parish_command_immutable_update
BEFORE UPDATE ON offertory_parish_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_command_immutable_delete
BEFORE DELETE ON offertory_parish_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_parish_directory
ON offertory_parishes(directory_status,country_code,city,display_name);

CREATE INDEX IF NOT EXISTS offertory_parish_schema_v1
ON offertory_parishes(id);
