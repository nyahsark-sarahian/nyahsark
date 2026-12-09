CREATE TABLE IF NOT EXISTS parish_request_status_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 from_status TEXT NOT NULL CHECK(from_status IN ('SUBMITTED','ASSIGNED','SCHEDULED','COMPLETED','CANCELLED')),
 to_status TEXT NOT NULL CHECK(to_status IN ('SUBMITTED','ASSIGNED','SCHEDULED','COMPLETED','CANCELLED')),
 actor_subject TEXT NOT NULL CHECK(length(actor_subject) BETWEEN 8 AND 120),
 note TEXT NOT NULL CHECK(length(note) BETWEEN 1 AND 400),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_status_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 event_id TEXT NOT NULL REFERENCES parish_request_status_events(id) ON DELETE RESTRICT,
 request_cmd_id TEXT NOT NULL CHECK(length(request_cmd_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('RECORD_STATUS')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_cmd_id)
);

CREATE TRIGGER IF NOT EXISTS parish_status_command_immutable_update
BEFORE UPDATE ON parish_status_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_STATUS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_status_command_immutable_delete
BEFORE DELETE ON parish_status_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_STATUS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_status_event_request
ON parish_request_status_events(request_id,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_status_schema_v1
ON parish_request_status_events(id);
