CREATE TABLE IF NOT EXISTS parish_verified_responders(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN ('PRIEST','DEACON','EXTRAORDINARY_MINISTER')),
 organization_label TEXT NOT NULL CHECK(length(organization_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(account_subject,role)
);

CREATE TABLE IF NOT EXISTS parish_request_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 responder_id TEXT NOT NULL REFERENCES parish_verified_responders(id) ON DELETE RESTRICT,
 responder_subject TEXT NOT NULL CHECK(length(responder_subject) BETWEEN 8 AND 120),
 responder_role TEXT NOT NULL CHECK(responder_role IN ('PRIEST','DEACON','EXTRAORDINARY_MINISTER')),
 verification_snapshot_hash TEXT NOT NULL CHECK(length(verification_snapshot_hash)=64 AND verification_snapshot_hash NOT GLOB '*[^0-9a-f]*'),
 state TEXT NOT NULL CHECK(state IN ('PROPOSED','ACCEPTED','REJECTED','CANCELLED')),
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 1 AND 400),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_assignment_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT REFERENCES parish_assistance_requests(id) ON DELETE RESTRICT,
 assignment_id TEXT REFERENCES parish_request_assignments(id) ON DELETE RESTRICT,
 responder_id TEXT REFERENCES parish_verified_responders(id) ON DELETE RESTRICT,
 request_cmd_id TEXT NOT NULL CHECK(length(request_cmd_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('REGISTER_RESPONDER','ASSIGN','DECIDE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_cmd_id)
);

CREATE TRIGGER IF NOT EXISTS parish_assignment_command_immutable_update
BEFORE UPDATE ON parish_assignment_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ASSIGNMENT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_assignment_command_immutable_delete
BEFORE DELETE ON parish_assignment_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ASSIGNMENT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_assignment_request_state
ON parish_request_assignments(request_id,state);

CREATE INDEX IF NOT EXISTS parish_assignment_schema_v1
ON parish_request_assignments(id);
