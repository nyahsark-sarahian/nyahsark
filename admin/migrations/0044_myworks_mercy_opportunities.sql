CREATE TABLE IF NOT EXISTS myworks_mercy_opportunities(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL UNIQUE CHECK(length(public_slug) BETWEEN 2 AND 80 AND public_slug NOT GLOB '*[^a-z0-9-]*'),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 work_category TEXT NOT NULL CHECK(work_category IN ('CORPORAL','SPIRITUAL')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED','CANCELLED')),
 capacity INTEGER NOT NULL CHECK(typeof(capacity)='integer' AND capacity>=1 AND capacity<=10000),
 signup_count INTEGER NOT NULL DEFAULT 0 CHECK(typeof(signup_count)='integer' AND signup_count>=0 AND signup_count<=capacity),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS myworks_volunteer_signups(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 opportunity_id TEXT NOT NULL REFERENCES myworks_mercy_opportunities(id) ON DELETE RESTRICT,
 volunteer_subject TEXT NOT NULL CHECK(length(volunteer_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('REQUESTED','CONFIRMED','CANCELLED')),
 accommodation_note TEXT CHECK(accommodation_note IS NULL OR length(accommodation_note) BETWEEN 1 AND 400),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(opportunity_id,volunteer_subject)
);

CREATE TABLE IF NOT EXISTS myworks_mercy_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 opportunity_id TEXT NOT NULL REFERENCES myworks_mercy_opportunities(id) ON DELETE RESTRICT,
 signup_id TEXT REFERENCES myworks_volunteer_signups(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_OPPORTUNITY','CREATE_SIGNUP')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_mercy_command_immutable_update
BEFORE UPDATE ON myworks_mercy_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_MERCY_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_mercy_command_immutable_delete
BEFORE DELETE ON myworks_mercy_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_MERCY_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS myworks_mercy_opportunity_status
ON myworks_mercy_opportunities(status,work_category,title);

CREATE INDEX IF NOT EXISTS myworks_mercy_schema_v1
ON myworks_mercy_opportunities(id);
