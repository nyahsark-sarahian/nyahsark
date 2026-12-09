CREATE TABLE IF NOT EXISTS formation_topics(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 800),
 sources_summary TEXT NOT NULL CHECK(length(sources_summary) BETWEEN 1 AND 400),
 accessibility_formats TEXT NOT NULL CHECK(length(accessibility_formats) BETWEEN 1 AND 200),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS ocia_programs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 parish_label TEXT NOT NULL CHECK(length(parish_label) BETWEEN 1 AND 160),
 region_code TEXT NOT NULL CHECK(length(region_code) BETWEEN 2 AND 16),
 schedule_summary TEXT NOT NULL CHECK(length(schedule_summary) BETWEEN 1 AND 400),
 accessibility_summary TEXT NOT NULL CHECK(length(accessibility_summary) BETWEEN 1 AND 400),
 contact_summary TEXT NOT NULL CHECK(length(contact_summary) BETWEEN 1 AND 400),
 verified_at INTEGER NOT NULL CHECK(typeof(verified_at)='integer' AND verified_at > 0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','STALE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS formation_plans(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 language_preference TEXT NOT NULL CHECK(length(language_preference) BETWEEN 2 AND 16),
 accessibility_needs TEXT NOT NULL CHECK(length(accessibility_needs) BETWEEN 1 AND 400),
 interests_json TEXT NOT NULL CHECK(json_valid(interests_json) AND length(interests_json)<=2000),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','CLEARED','DELETED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ocia_inquiries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 plan_id TEXT REFERENCES formation_plans(id) ON DELETE RESTRICT,
 program_id TEXT NOT NULL REFERENCES ocia_programs(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 message_summary TEXT NOT NULL CHECK(length(message_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','ACKNOWLEDGED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS seeker_ocia_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_TOPIC','PUBLISH_PROGRAM','CREATE_PLAN','CLEAR_PLAN','SUBMIT_INQUIRY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS seeker_ocia_command_immutable_update
BEFORE UPDATE ON seeker_ocia_commands
BEGIN
  SELECT RAISE(ABORT,'SEEKER_OCIA_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS seeker_ocia_command_immutable_delete
BEFORE DELETE ON seeker_ocia_commands
BEGIN
  SELECT RAISE(ABORT,'SEEKER_OCIA_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS formation_topic_status
ON formation_topics(status);

CREATE INDEX IF NOT EXISTS ocia_program_region_status
ON ocia_programs(region_code,status);

CREATE INDEX IF NOT EXISTS formation_plan_owner
ON formation_plans(owner_subject,status);

CREATE INDEX IF NOT EXISTS ocia_inquiry_program
ON ocia_inquiries(program_id,status);

CREATE INDEX IF NOT EXISTS seeker_ocia_schema_v1
ON formation_topics(id);
