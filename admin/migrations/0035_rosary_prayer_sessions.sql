CREATE TABLE IF NOT EXISTS rosary_prayer_sessions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 mystery_set TEXT NOT NULL CHECK(mystery_set IN ('JOYFUL','SORROWFUL','GLORIOUS','LUMINOUS')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','PAUSED','COMPLETED','ABANDONED')),
 bead_index INTEGER NOT NULL DEFAULT 0 CHECK(typeof(bead_index)='integer' AND bead_index>=0 AND bead_index<=59),
 illuminated INTEGER NOT NULL DEFAULT 0 CHECK(illuminated IN (0,1)),
 offline_checkpoint INTEGER NOT NULL DEFAULT 0 CHECK(offline_checkpoint IN (0,1)),
 content_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(content_version)='integer' AND content_version>=1),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_prayer_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 session_id TEXT NOT NULL REFERENCES rosary_prayer_sessions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('START','ADVANCE','COMPLETE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(session_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_prayer_command_immutable_update
BEFORE UPDATE ON rosary_prayer_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_PRAYER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_prayer_command_immutable_delete
BEFORE DELETE ON rosary_prayer_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_PRAYER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS rosary_prayer_session_account
ON rosary_prayer_sessions(account_id,status,updated_at DESC);

CREATE INDEX IF NOT EXISTS rosary_prayer_session_schema_v1
ON rosary_prayer_sessions(id);
