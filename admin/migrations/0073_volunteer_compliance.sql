CREATE TABLE IF NOT EXISTS volunteer_applications(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 applicant_subject TEXT NOT NULL CHECK(length(applicant_subject) BETWEEN 8 AND 120),
 parish_label TEXT NOT NULL CHECK(length(parish_label) BETWEEN 1 AND 160),
 role_interest TEXT NOT NULL CHECK(length(role_interest) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','UNDER_REVIEW','ACCEPTED','DECLINED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS volunteer_training_modules(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 required INTEGER NOT NULL CHECK(required IN (0,1)),
 renew_every_days INTEGER NOT NULL CHECK(typeof(renew_every_days)='integer' AND renew_every_days BETWEEN 30 AND 1825),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS volunteer_training_completions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 applicant_subject TEXT NOT NULL CHECK(length(applicant_subject) BETWEEN 8 AND 120),
 training_module_id TEXT NOT NULL REFERENCES volunteer_training_modules(id) ON DELETE RESTRICT,
 completed_at INTEGER NOT NULL CHECK(typeof(completed_at)='integer' AND completed_at>0),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>completed_at),
 status TEXT NOT NULL CHECK(status IN ('COMPLETE','EXPIRED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(applicant_subject,training_module_id,completed_at)
);

CREATE TABLE IF NOT EXISTS volunteer_renewal_notifications(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 applicant_subject TEXT NOT NULL CHECK(length(applicant_subject) BETWEEN 8 AND 120),
 training_module_id TEXT NOT NULL REFERENCES volunteer_training_modules(id) ON DELETE RESTRICT,
 channel TEXT NOT NULL CHECK(channel IN ('EMAIL','IN_APP')),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','RECORDED','CANCELLED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS volunteer_compliance_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER','PUBLISH_TRAINING','COMPLETE_TRAINING','QUEUE_RENEWAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS volunteer_compliance_command_immutable_update
BEFORE UPDATE ON volunteer_compliance_commands
BEGIN
  SELECT RAISE(ABORT,'VOLUNTEER_COMPLIANCE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS volunteer_compliance_command_immutable_delete
BEFORE DELETE ON volunteer_compliance_commands
BEGIN
  SELECT RAISE(ABORT,'VOLUNTEER_COMPLIANCE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS volunteer_application_subject_status
ON volunteer_applications(applicant_subject,status);

CREATE INDEX IF NOT EXISTS volunteer_training_status
ON volunteer_training_modules(status,required);

CREATE INDEX IF NOT EXISTS volunteer_completion_subject
ON volunteer_training_completions(applicant_subject,status,expires_at);

CREATE INDEX IF NOT EXISTS volunteer_compliance_schema_v1
ON volunteer_applications(id);
