CREATE TABLE IF NOT EXISTS artisan_time_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 assignment_id TEXT REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 started_at INTEGER NOT NULL CHECK(typeof(started_at)='integer' AND started_at>=0),
 ended_at INTEGER CHECK(ended_at IS NULL OR (typeof(ended_at)='integer' AND ended_at>=started_at)),
 break_seconds INTEGER NOT NULL DEFAULT 0 CHECK(typeof(break_seconds)='integer' AND break_seconds BETWEEN 0 AND 86400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SUBMITTED','APPROVED','CORRECTED')),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=2000),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_time_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 time_entry_id TEXT NOT NULL REFERENCES artisan_time_entries(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','CORRECT','SUBMIT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(time_entry_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_time_command_immutable_update
BEFORE UPDATE ON artisan_time_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_TIME_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_time_command_immutable_delete
BEFORE DELETE ON artisan_time_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_TIME_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_time_participant
ON artisan_time_entries(participant_id,started_at DESC);

CREATE INDEX IF NOT EXISTS artisan_time_schema_v1
ON artisan_time_entries(id);
