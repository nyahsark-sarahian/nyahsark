CREATE TABLE IF NOT EXISTS myworks_prayer_intentions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 intention_text TEXT NOT NULL CHECK(length(intention_text) BETWEEN 1 AND 800),
 privacy_scope TEXT NOT NULL CHECK(privacy_scope IN ('PRIVATE','PARISH_MODERATED')),
 moderation_state TEXT NOT NULL CHECK(moderation_state IN ('PRIVATE_ONLY','PENDING_REVIEW','APPROVED','REJECTED')),
 consent_recorded INTEGER NOT NULL CHECK(consent_recorded=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_prayer_intention_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intention_id TEXT NOT NULL REFERENCES myworks_prayer_intentions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_prayer_intention_command_immutable_update
BEFORE UPDATE ON myworks_prayer_intention_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PRAYER_INTENTION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_prayer_intention_command_immutable_delete
BEFORE DELETE ON myworks_prayer_intention_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_PRAYER_INTENTION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS myworks_prayer_intention_owner
ON myworks_prayer_intentions(owner_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS myworks_prayer_intention_schema_v1
ON myworks_prayer_intentions(id);
