-- BE-PA-05: Coordinator routing proposals with human confirm (v5).
-- Policy may propose; only a human commit creates the assignment. No auto-assign.

CREATE TABLE IF NOT EXISTS parish_routing_proposals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intake_request_id TEXT NOT NULL REFERENCES parish_taxonomy_intake_requests(id) ON DELETE RESTRICT,
 proposed_credential_id TEXT NOT NULL REFERENCES parish_responder_credentials(id) ON DELETE RESTRICT,
 proposed_role_code TEXT NOT NULL CHECK(proposed_role_code IN ('PRIEST','DEACON','COORDINATOR','VOLUNTEER')),
 status TEXT NOT NULL CHECK(status IN ('PROPOSED','CONFIRMED','SUPERSEDED','DECLINED')),
 expected_version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(expected_version)='integer' AND expected_version>=1),
 basis_label TEXT NOT NULL CHECK(length(basis_label) BETWEEN 1 AND 200),
 sensitive_narrative TEXT CHECK(sensitive_narrative IS NULL),
 automatic_assignment INTEGER NOT NULL DEFAULT 0 CHECK(automatic_assignment=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_routing_assignments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intake_request_id TEXT NOT NULL REFERENCES parish_taxonomy_intake_requests(id) ON DELETE RESTRICT,
 credential_id TEXT NOT NULL REFERENCES parish_responder_credentials(id) ON DELETE RESTRICT,
 proposal_id TEXT NOT NULL REFERENCES parish_routing_proposals(id) ON DELETE RESTRICT,
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_routing_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PROPOSE_ASSIGNMENT','CONFIRM_ASSIGNMENT','REASSIGN','LIST_QUEUE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=6000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_routing_command_immutable_update
BEFORE UPDATE ON parish_routing_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ROUTING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_routing_command_immutable_delete
BEFORE DELETE ON parish_routing_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_ROUTING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_routing_proposal_intake
ON parish_routing_proposals(intake_request_id,status);

CREATE INDEX IF NOT EXISTS parish_routing_assignment_status
ON parish_routing_assignments(status,intake_request_id);

CREATE UNIQUE INDEX IF NOT EXISTS parish_routing_assignment_one_active
ON parish_routing_assignments(intake_request_id) WHERE status='ACTIVE';

CREATE INDEX IF NOT EXISTS parish_routing_schema_v1
ON parish_routing_proposals(id);
