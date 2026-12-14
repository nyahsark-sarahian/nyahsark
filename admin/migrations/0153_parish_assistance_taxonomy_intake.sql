-- BE-PA-01/02: Taxonomy-bound intake drafts + delegation (v5).
-- Client eligibility is never authority. Live routing stays off.

CREATE TABLE IF NOT EXISTS parish_assistance_delegations(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 grantor_subject TEXT NOT NULL CHECK(length(grantor_subject) BETWEEN 8 AND 120),
 delegate_subject TEXT NOT NULL CHECK(length(delegate_subject) BETWEEN 8 AND 120),
 subject_label TEXT NOT NULL CHECK(length(subject_label) BETWEEN 1 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED','EXPIRED')),
 expires_at INTEGER NOT NULL CHECK(typeof(expires_at)='integer' AND expires_at>=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 CHECK(grantor_subject<>delegate_subject)
);

CREATE TABLE IF NOT EXISTS parish_taxonomy_intake_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 taxonomy_category_id TEXT NOT NULL REFERENCES parish_service_taxonomy_categories(id) ON DELETE RESTRICT,
 taxonomy_version_id TEXT NOT NULL REFERENCES parish_service_taxonomy_versions(id) ON DELETE RESTRICT,
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 subject_subject TEXT NOT NULL CHECK(length(subject_subject) BETWEEN 8 AND 120),
 delegation_id TEXT REFERENCES parish_assistance_delegations(id) ON DELETE RESTRICT,
 for_self INTEGER NOT NULL CHECK(for_self IN (0,1)),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 preferred_contact_window TEXT CHECK(preferred_contact_window IS NULL OR length(preferred_contact_window) BETWEEN 1 AND 120),
 client_eligibility_claimed INTEGER NOT NULL DEFAULT 0 CHECK(client_eligibility_claimed=0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SUBMITTED','CANCELLED','NEEDS_INFO','NO_MATCH')),
 live_routing_enabled INTEGER NOT NULL DEFAULT 0 CHECK(live_routing_enabled=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS parish_taxonomy_intake_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'CREATE_DELEGATION','REVOKE_DELEGATION','CREATE_DRAFT','SUBMIT_REQUEST','CANCEL_REQUEST'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_intake_command_immutable_update
BEFORE UPDATE ON parish_taxonomy_intake_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_INTAKE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS parish_taxonomy_intake_command_immutable_delete
BEFORE DELETE ON parish_taxonomy_intake_commands
BEGIN
  SELECT RAISE(ABORT,'PARISH_TAXONOMY_INTAKE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS parish_assistance_delegation_delegate
ON parish_assistance_delegations(delegate_subject,status,expires_at);

CREATE INDEX IF NOT EXISTS parish_taxonomy_intake_requester
ON parish_taxonomy_intake_requests(requester_subject,status,created_at DESC);

CREATE INDEX IF NOT EXISTS parish_taxonomy_intake_schema_v1
ON parish_taxonomy_intake_requests(id);
