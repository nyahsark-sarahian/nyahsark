CREATE TABLE IF NOT EXISTS parish_appointments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 assignment_id TEXT NOT NULL REFERENCES parish_request_assignments(id) ON DELETE RESTRICT,
 starts_at INTEGER NOT NULL CHECK(typeof(starts_at)='integer' AND starts_at>0),
 ends_at INTEGER NOT NULL CHECK(typeof(ends_at)='integer' AND ends_at>0),
 timezone TEXT NOT NULL CHECK(length(timezone) BETWEEN 1 AND 64),
 contact_mode TEXT NOT NULL CHECK(contact_mode IN ('IN_PERSON','PHONE','VIDEO')),
 state TEXT NOT NULL CHECK(state IN ('PROPOSED','CONFIRMED','CANCELLED','COMPLETED')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(ends_at>starts_at)
);

CREATE TABLE IF NOT EXISTS parish_appointment_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 appointment_id TEXT NOT NULL REFERENCES parish_appointments(id) ON DELETE RESTRICT,
 request_cmd_id TEXT NOT NULL CHECK(length(request_cmd_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PROPOSE','CONFIRM')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_cmd_id)
);

CREATE TRIGGER IF NOT EXISTS parish_appointment_command_immutable_update
BEFORE UPDATE ON parish_appointment_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_APPOINTMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_appointment_command_immutable_delete
BEFORE DELETE ON parish_appointment_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_APPOINTMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_appointment_request_state
ON parish_appointments(request_id,state,starts_at);

CREATE INDEX IF NOT EXISTS parish_appointment_schema_v1
ON parish_appointments(id);
