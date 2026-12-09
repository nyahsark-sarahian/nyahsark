CREATE TABLE IF NOT EXISTS offertory_donor_preferences(
 account_subject TEXT PRIMARY KEY CHECK(length(account_subject) BETWEEN 8 AND 120),
 home_parish_id TEXT REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 privacy_visibility TEXT NOT NULL DEFAULT 'PRIVATE' CHECK(privacy_visibility IN ('PRIVATE','PARISH_VISIBLE','PUBLIC_ANONYMOUS')),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_saved_parishes(
 account_subject TEXT NOT NULL REFERENCES offertory_donor_preferences(account_subject) ON DELETE RESTRICT,
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 is_home INTEGER NOT NULL DEFAULT 0 CHECK(is_home IN (0,1)),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 PRIMARY KEY(account_subject,parish_id)
);

CREATE TABLE IF NOT EXISTS offertory_preference_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('SET_HOME','CLEAR_HOME','SAVE_PARISH','REMOVE_PARISH')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_preference_command_immutable_update
BEFORE UPDATE ON offertory_preference_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PREFERENCE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_preference_command_immutable_delete
BEFORE DELETE ON offertory_preference_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PREFERENCE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_saved_parish_home
ON offertory_saved_parishes(account_subject,is_home);

CREATE INDEX IF NOT EXISTS offertory_home_parish_schema_v1
ON offertory_donor_preferences(account_subject);
