CREATE TABLE IF NOT EXISTS disability_accessibility_profiles(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 preferences_summary TEXT NOT NULL CHECK(length(preferences_summary) BETWEEN 1 AND 800),
 barriers_summary TEXT NOT NULL CHECK(length(barriers_summary) BETWEEN 0 AND 800),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 diagnosis_captured INTEGER NOT NULL CHECK(diagnosis_captured=0),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','CLEARED','DELETED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS disability_accommodation_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 profile_id TEXT NOT NULL REFERENCES disability_accessibility_profiles(id) ON DELETE RESTRICT,
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 org_id TEXT NOT NULL CHECK(length(org_id) BETWEEN 8 AND 80),
 request_summary TEXT NOT NULL CHECK(length(request_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN (
  'SUBMITTED','IN_REVIEW','APPROVED','DENIED','APPEALED','FULFILLED','WITHDRAWN'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS disability_accommodation_plans(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES disability_accommodation_requests(id) ON DELETE RESTRICT,
 decision TEXT NOT NULL CHECK(decision IN ('APPROVED','DENIED')),
 reason_summary TEXT NOT NULL CHECK(length(reason_summary) BETWEEN 1 AND 800),
 delivery_owner_subject TEXT NOT NULL CHECK(length(delivery_owner_subject) BETWEEN 8 AND 120),
 timeline_summary TEXT NOT NULL CHECK(length(timeline_summary) BETWEEN 1 AND 400),
 autonomous INTEGER NOT NULL CHECK(autonomous=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS disability_adapted_resources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 topic_label TEXT NOT NULL CHECK(length(topic_label) BETWEEN 1 AND 160),
 format_label TEXT NOT NULL CHECK(length(format_label) BETWEEN 1 AND 80),
 accessibility_metadata TEXT NOT NULL CHECK(length(accessibility_metadata) BETWEEN 1 AND 400),
 version_label TEXT NOT NULL CHECK(length(version_label) BETWEEN 1 AND 40),
 rights_status TEXT NOT NULL CHECK(rights_status IN ('CLEARED','RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS disability_accommodation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_PROFILE','SUBMIT_REQUEST','RECORD_PLAN','PUBLISH_RESOURCE','APPEAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS disability_accommodation_command_immutable_update
BEFORE UPDATE ON disability_accommodation_commands
BEGIN
  SELECT RAISE(ABORT,'DISABILITY_ACCOMMODATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS disability_accommodation_command_immutable_delete
BEFORE DELETE ON disability_accommodation_commands
BEGIN
  SELECT RAISE(ABORT,'DISABILITY_ACCOMMODATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS disability_accessibility_profile_owner
ON disability_accessibility_profiles(owner_subject,status);

CREATE INDEX IF NOT EXISTS disability_accommodation_request_owner
ON disability_accommodation_requests(owner_subject,status);

CREATE INDEX IF NOT EXISTS disability_accommodation_plan_request
ON disability_accommodation_plans(request_id,status);

CREATE INDEX IF NOT EXISTS disability_adapted_resource_status
ON disability_adapted_resources(status,format_label);

CREATE INDEX IF NOT EXISTS disability_accommodation_schema_v1
ON disability_accessibility_profiles(id);
