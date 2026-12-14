-- BE-PA-04: Responder credentials and human accept/decline (v5).
-- No automatic assignment. Expired credentials remove access.

CREATE TABLE IF NOT EXISTS parish_responder_credentials(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 responder_subject TEXT NOT NULL CHECK(length(responder_subject) BETWEEN 8 AND 120),
 role_code TEXT NOT NULL CHECK(role_code IN ('PRIEST','DEACON','COORDINATOR','VOLUNTEER')),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','EXPIRED','REVOKED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_responder_dispositions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 intake_request_id TEXT NOT NULL REFERENCES parish_taxonomy_intake_requests(id) ON DELETE RESTRICT,
 credential_id TEXT NOT NULL REFERENCES parish_responder_credentials(id) ON DELETE RESTRICT,
 disposition TEXT NOT NULL CHECK(disposition IN ('ACCEPTED','DECLINED')),
 note TEXT CHECK(note IS NULL OR length(note) BETWEEN 1 AND 400),
 automatic_assignment INTEGER NOT NULL DEFAULT 0 CHECK(automatic_assignment=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_responder_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'VERIFY_CREDENTIAL','REVOKE_CREDENTIAL','ACCEPT_ASSIGNMENT','DECLINE_ASSIGNMENT'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_responder_command_immutable_update
BEFORE UPDATE ON parish_responder_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_RESPONDER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_responder_command_immutable_delete
BEFORE DELETE ON parish_responder_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_RESPONDER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_responder_credential_subject
ON parish_responder_credentials(responder_subject,status,expires_at);

CREATE INDEX IF NOT EXISTS parish_responder_disposition_intake
ON parish_responder_dispositions(intake_request_id,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_responder_schema_v1
ON parish_responder_credentials(id);
