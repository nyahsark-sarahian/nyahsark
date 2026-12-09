CREATE TABLE IF NOT EXISTS artisan_participants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT CHECK(account_subject IS NULL OR length(account_subject) BETWEEN 8 AND 160),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 120),
 preferred_language TEXT NOT NULL CHECK(length(preferred_language) BETWEEN 2 AND 16),
 communication_preference TEXT NOT NULL CHECK(communication_preference IN ('email','phone','assisted')),
 accessibility_preferences_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(accessibility_preferences_json) AND length(accessibility_preferences_json)<=4000),
 privacy_level TEXT NOT NULL CHECK(privacy_level IN ('PRIVATE','CONSENT_REQUIRED')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject)
);

CREATE TABLE IF NOT EXISTS artisan_participant_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 expected_content_version INTEGER CHECK(expected_content_version IS NULL OR (typeof(expected_content_version)='integer' AND expected_content_version>=1)),
 expected_content_hash TEXT CHECK(expected_content_hash IS NULL OR (length(expected_content_hash)=64 AND expected_content_hash NOT GLOB '*[^0-9a-f]*')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(participant_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_participant_command_immutable_update
BEFORE UPDATE ON artisan_participant_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_PARTICIPANT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_participant_command_immutable_delete
BEFORE DELETE ON artisan_participant_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_PARTICIPANT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_participant_language
ON artisan_participants(preferred_language,display_name);

CREATE INDEX IF NOT EXISTS artisan_participant_schema_v1
ON artisan_participants(id);
