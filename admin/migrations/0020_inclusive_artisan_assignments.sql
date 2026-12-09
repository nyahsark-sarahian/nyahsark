CREATE TABLE IF NOT EXISTS artisan_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL DEFAULT '' CHECK(length(summary)<=4000),
 status TEXT NOT NULL CHECK(status IN ('OFFERED','ACCEPTED','DECLINED','IN_PROGRESS','SUBMITTED','COMPLETED','CANCELLED')),
 support_needed INTEGER NOT NULL DEFAULT 0 CHECK(support_needed IN (0,1)),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_assignment_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','ACCEPT','DECLINE','REQUEST_HELP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(assignment_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_assignment_command_immutable_update
BEFORE UPDATE ON artisan_assignment_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_assignment_command_immutable_delete
BEFORE DELETE ON artisan_assignment_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_ASSIGNMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_assignment_participant
ON artisan_assignments(participant_id,status,updated_at DESC);

CREATE INDEX IF NOT EXISTS artisan_assignment_schema_v1
ON artisan_assignments(id);
