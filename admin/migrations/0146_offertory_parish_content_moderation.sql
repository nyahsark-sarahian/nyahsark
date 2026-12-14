-- OFF-37: parish content moderation — authorized publishers, source dates/audit,
-- and privacy-preserving safe notices (no pastoral/donor payloads).

CREATE TABLE IF NOT EXISTS offertory_parish_publisher_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role='CONTENT_EDITOR'),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(parish_id,subject,role)
);

CREATE TABLE IF NOT EXISTS offertory_parish_content_sources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 entity_type TEXT NOT NULL CHECK(entity_type IN ('SERVICE_TIME','POST')),
 entity_id TEXT NOT NULL CHECK(length(entity_id) BETWEEN 8 AND 80),
 source_label TEXT NOT NULL CHECK(length(source_label) BETWEEN 1 AND 160),
 source_as_of INTEGER NOT NULL CHECK(typeof(source_as_of)='integer' AND source_as_of>=0),
 next_review_at INTEGER CHECK(next_review_at IS NULL OR (typeof(next_review_at)='integer' AND next_review_at>=0)),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(entity_type,entity_id)
);

CREATE TABLE IF NOT EXISTS offertory_parish_safe_notices(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 parish_id TEXT NOT NULL REFERENCES offertory_parishes(id) ON DELETE RESTRICT,
 topic TEXT NOT NULL CHECK(topic IN ('SCHEDULE_UPDATE','ANNOUNCEMENT','EVENT')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 120),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('QUEUED')),
 contains_pastoral INTEGER NOT NULL DEFAULT 0 CHECK(contains_pastoral=0),
 contains_donor INTEGER NOT NULL DEFAULT 0 CHECK(contains_donor=0),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_parish_moderation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'GRANT_PUBLISHER','ATTACH_SOURCE','PUBLISH_POST','WITHDRAW_POST','QUEUE_SAFE_NOTICE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_parish_moderation_command_immutable_update
BEFORE UPDATE ON offertory_parish_moderation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_MODERATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_parish_moderation_command_immutable_delete
BEFORE DELETE ON offertory_parish_moderation_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_PARISH_MODERATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_parish_publisher_grant_parish
ON offertory_parish_publisher_grants(parish_id,status);

CREATE INDEX IF NOT EXISTS offertory_parish_content_source_parish
ON offertory_parish_content_sources(parish_id,entity_type);

CREATE INDEX IF NOT EXISTS offertory_parish_safe_notice_parish
ON offertory_parish_safe_notices(parish_id,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_parish_content_moderation_schema_v1
ON offertory_parish_moderation_commands(action);
