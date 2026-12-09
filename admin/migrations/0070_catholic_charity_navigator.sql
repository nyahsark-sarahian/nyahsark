CREATE TABLE IF NOT EXISTS catholic_charities(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 mission_summary TEXT NOT NULL CHECK(length(mission_summary) BETWEEN 1 AND 400),
 focus_area TEXT NOT NULL CHECK(focus_area IN (
  'POVERTY','HOUSING','HEALTH','EDUCATION','REFUGEE','DISASTER','FAMILY','OTHER'
 )),
 region_code TEXT NOT NULL CHECK(length(region_code) BETWEEN 2 AND 16),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS charity_programs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 charity_id TEXT NOT NULL REFERENCES catholic_charities(id) ON DELETE RESTRICT,
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 program_kind TEXT NOT NULL CHECK(program_kind IN ('ASSISTANCE','GIVING','VOLUNTEER','OTHER')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS charity_comparison_snapshots(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 charity_ids_json TEXT NOT NULL CHECK(json_valid(charity_ids_json) AND length(charity_ids_json)<=1000),
 snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json) AND length(snapshot_json)<=8000),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS charity_assistance_inquiries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 charity_id TEXT REFERENCES catholic_charities(id) ON DELETE RESTRICT,
 program_id TEXT REFERENCES charity_programs(id) ON DELETE RESTRICT,
 need_summary TEXT NOT NULL CHECK(length(need_summary) BETWEEN 1 AND 400),
 preferred_contact TEXT NOT NULL CHECK(length(preferred_contact) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','ROUTED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS charity_navigator_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_CHARITY','PUBLISH_PROGRAM','COMPARE','SUBMIT_INQUIRY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS charity_navigator_command_immutable_update
BEFORE UPDATE ON charity_navigator_commands
BEGIN
  SELECT RAISE(ABORT,'CHARITY_NAVIGATOR_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS charity_navigator_command_immutable_delete
BEFORE DELETE ON charity_navigator_commands
BEGIN
  SELECT RAISE(ABORT,'CHARITY_NAVIGATOR_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS catholic_charity_status_focus
ON catholic_charities(status,focus_area,region_code);

CREATE INDEX IF NOT EXISTS charity_program_status_kind
ON charity_programs(status,program_kind,charity_id);

CREATE INDEX IF NOT EXISTS charity_navigator_schema_v1
ON catholic_charities(id);
