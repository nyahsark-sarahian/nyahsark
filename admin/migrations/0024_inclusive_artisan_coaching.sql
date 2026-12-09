CREATE TABLE IF NOT EXISTS artisan_help_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 assignment_id TEXT REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','ACKNOWLEDGED','IN_PROGRESS','RESOLVED','CLOSED')),
 channel TEXT NOT NULL CHECK(channel IN ('IN_APP','PHONE','EMAIL','ASSISTED')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 2000),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_help_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 help_id TEXT NOT NULL REFERENCES artisan_help_requests(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','ACKNOWLEDGE','RESOLVE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(help_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_help_command_immutable_update
BEFORE UPDATE ON artisan_help_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_HELP_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_help_command_immutable_delete
BEFORE DELETE ON artisan_help_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_HELP_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_help_participant
ON artisan_help_requests(participant_id,status,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_help_schema_v1
ON artisan_help_requests(id);
