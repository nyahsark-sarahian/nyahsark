CREATE TABLE IF NOT EXISTS artisan_schedule_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 timezone TEXT NOT NULL CHECK(length(timezone) BETWEEN 1 AND 64),
 starts_at INTEGER NOT NULL CHECK(typeof(starts_at)='integer' AND starts_at>=0),
 ends_at INTEGER NOT NULL CHECK(typeof(ends_at)='integer' AND ends_at>starts_at),
 category TEXT NOT NULL CHECK(category IN ('WORK','BREAK','COACHING','TRAINING','OTHER')),
 status TEXT NOT NULL CHECK(status IN ('SCHEDULED','CHANGE_REQUESTED','APPROVED_CHANGE','CANCELLED')),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=2000),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS artisan_schedule_change_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 schedule_id TEXT NOT NULL REFERENCES artisan_schedule_entries(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 proposed_starts_at INTEGER CHECK(proposed_starts_at IS NULL OR (typeof(proposed_starts_at)='integer' AND proposed_starts_at>=0)),
 proposed_ends_at INTEGER CHECK(proposed_ends_at IS NULL OR (typeof(proposed_ends_at)='integer' AND proposed_ends_at>=0)),
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 1 AND 2000),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','APPROVED','DECLINED')),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id),
 CHECK(proposed_ends_at IS NULL OR proposed_starts_at IS NULL OR proposed_ends_at>proposed_starts_at)
);

CREATE TABLE IF NOT EXISTS artisan_schedule_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 schedule_id TEXT NOT NULL REFERENCES artisan_schedule_entries(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','REQUEST_CHANGE','APPROVE_CHANGE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(schedule_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_schedule_command_immutable_update
BEFORE UPDATE ON artisan_schedule_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SCHEDULE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_schedule_command_immutable_delete
BEFORE DELETE ON artisan_schedule_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SCHEDULE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_schedule_change_immutable_update
BEFORE UPDATE ON artisan_schedule_change_requests
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SCHEDULE_CHANGE_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_schedule_change_immutable_delete
BEFORE DELETE ON artisan_schedule_change_requests
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SCHEDULE_CHANGE_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_schedule_participant
ON artisan_schedule_entries(participant_id,starts_at,ends_at);

CREATE INDEX IF NOT EXISTS artisan_schedule_schema_v1
ON artisan_schedule_entries(id);
