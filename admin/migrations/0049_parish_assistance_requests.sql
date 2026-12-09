CREATE TABLE IF NOT EXISTS parish_assistance_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 category_id TEXT NOT NULL REFERENCES parish_service_categories(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 for_self INTEGER NOT NULL CHECK(for_self IN (0,1)),
 authority_note TEXT CHECK(authority_note IS NULL OR length(authority_note) BETWEEN 1 AND 400),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','CANCELLED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_assistance_request_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_record_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_assistance_request_command_immutable_update
BEFORE UPDATE ON parish_assistance_request_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ASSISTANCE_REQUEST_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_assistance_request_command_immutable_delete
BEFORE DELETE ON parish_assistance_request_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ASSISTANCE_REQUEST_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_assistance_request_requester
ON parish_assistance_requests(requester_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_assistance_request_schema_v1
ON parish_assistance_requests(id);
