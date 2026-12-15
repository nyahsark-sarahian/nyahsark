-- BE-PA-06: Appointment propose/accept for taxonomy intake (v5).
-- Notices stay local outbox. live_email_sent stuck 0.

CREATE TABLE IF NOT EXISTS parish_taxonomy_appointments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intake_request_id TEXT NOT NULL REFERENCES parish_taxonomy_intake_requests(id) ON DELETE RESTRICT,
 proposed_start_at INTEGER NOT NULL CHECK(typeof(proposed_start_at)='integer' AND proposed_start_at>=0),
 timezone TEXT NOT NULL CHECK(length(timezone) BETWEEN 1 AND 64),
 status TEXT NOT NULL CHECK(status IN ('PROPOSED','ACCEPTED','DECLINED','CANCELLED','CONFLICT')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_taxonomy_notice_outbox(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 appointment_id TEXT NOT NULL REFERENCES parish_taxonomy_appointments(id) ON DELETE RESTRICT,
 channel TEXT NOT NULL CHECK(channel='IN_APP'),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','SUPPRESSED')),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 body_preview TEXT NOT NULL CHECK(length(body_preview) BETWEEN 1 AND 200),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_taxonomy_schedule_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PROPOSE_APPOINTMENT','ACCEPT_APPOINTMENT','DECLINE_APPOINTMENT','CANCEL_APPOINTMENT')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_schedule_command_immutable_update
BEFORE UPDATE ON parish_taxonomy_schedule_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_SCHEDULE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_schedule_command_immutable_delete
BEFORE DELETE ON parish_taxonomy_schedule_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_SCHEDULE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_taxonomy_appointment_intake
ON parish_taxonomy_appointments(intake_request_id,status,proposed_start_at);

CREATE INDEX IF NOT EXISTS parish_taxonomy_schedule_schema_v1
ON parish_taxonomy_appointments(id);
