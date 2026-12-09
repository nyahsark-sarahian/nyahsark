CREATE TABLE IF NOT EXISTS rosary_coordinated_sessions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 mystery_set TEXT NOT NULL CHECK(mystery_set IN ('JOYFUL','SORROWFUL','GLORIOUS','LUMINOUS')),
 status TEXT NOT NULL CHECK(status IN ('SCHEDULED','LIVE','CLOSED')),
 starts_at INTEGER NOT NULL CHECK(typeof(starts_at)='integer' AND starts_at>=0),
 participant_count INTEGER NOT NULL DEFAULT 0 CHECK(typeof(participant_count)='integer' AND participant_count>=0),
 individual_enumeration INTEGER NOT NULL DEFAULT 0 CHECK(individual_enumeration=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS rosary_coordinated_participations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 session_id TEXT NOT NULL REFERENCES rosary_coordinated_sessions(id) ON DELETE RESTRICT,
 account_id TEXT NOT NULL REFERENCES rosary_accounts(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('JOINED','LEFT')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(session_id,account_id)
);

CREATE TABLE IF NOT EXISTS rosary_coordinated_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 session_id TEXT NOT NULL REFERENCES rosary_coordinated_sessions(id) ON DELETE RESTRICT,
 participation_id TEXT REFERENCES rosary_coordinated_participations(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_SESSION','JOIN_SESSION')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS rosary_coordinated_command_immutable_update
BEFORE UPDATE ON rosary_coordinated_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_COORDINATED_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_coordinated_command_immutable_delete
BEFORE DELETE ON rosary_coordinated_commands
BEGIN
  SELECT RAISE(ABORT,'ROSARY_COORDINATED_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS rosary_coordinated_no_enumeration
BEFORE UPDATE ON rosary_coordinated_sessions
BEGIN
  SELECT RAISE(ABORT,'ROSARY_COORDINATED_ENUMERATION_LOCKED')
  WHERE NEW.individual_enumeration<>0;
END;

CREATE INDEX IF NOT EXISTS rosary_coordinated_session_status
ON rosary_coordinated_sessions(status,starts_at);

CREATE INDEX IF NOT EXISTS rosary_coordinated_schema_v1
ON rosary_coordinated_sessions(id);
