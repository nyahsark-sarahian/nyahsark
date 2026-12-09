CREATE TABLE IF NOT EXISTS parish_notification_deliveries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 assignment_id TEXT REFERENCES parish_request_assignments(id) ON DELETE RESTRICT,
 appointment_id TEXT REFERENCES parish_appointments(id) ON DELETE RESTRICT,
 recipient_subject TEXT NOT NULL CHECK(length(recipient_subject) BETWEEN 8 AND 120),
 channel TEXT NOT NULL CHECK(channel IN ('IN_APP','EMAIL_QUEUED')),
 template_code TEXT NOT NULL CHECK(template_code IN (
   'REQUEST_CONFIRMATION','ASSIGNMENT_NOTICE','SCHEDULE_NOTICE','STATUS_UPDATE'
 )),
 safe_copy TEXT NOT NULL CHECK(length(safe_copy) BETWEEN 1 AND 400),
 delivery_state TEXT NOT NULL CHECK(delivery_state IN ('RECORDED','QUEUED','FAILED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_notification_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 delivery_id TEXT NOT NULL REFERENCES parish_notification_deliveries(id) ON DELETE RESTRICT,
 request_cmd_id TEXT NOT NULL CHECK(length(request_cmd_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('RECORD_DELIVERY')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_cmd_id)
);

CREATE TRIGGER IF NOT EXISTS parish_notification_command_immutable_update
BEFORE UPDATE ON parish_notification_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_NOTIFICATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_notification_command_immutable_delete
BEFORE DELETE ON parish_notification_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_NOTIFICATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_notification_request_recipient
ON parish_notification_deliveries(request_id,recipient_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_notification_schema_v1
ON parish_notification_deliveries(id);
