CREATE TABLE IF NOT EXISTS assistance_triage_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 parish_id TEXT NOT NULL CHECK(length(parish_id) BETWEEN 8 AND 80),
 need_summary TEXT NOT NULL CHECK(length(need_summary) BETWEEN 1 AND 800),
 safe_contact_preference TEXT NOT NULL CHECK(length(safe_contact_preference) BETWEEN 1 AND 200),
 risk_screen TEXT NOT NULL CHECK(risk_screen IN ('CLEAR','NEEDS_HUMAN','EMERGENCY_PATH')),
 status TEXT NOT NULL CHECK(status IN (
  'SUBMITTED','TRIAGED','REFERRED','DECLINED','WITHDRAWN','CLOSED'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ministry_profiles(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 parish_id TEXT NOT NULL CHECK(length(parish_id) BETWEEN 8 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 service_area TEXT NOT NULL CHECK(length(service_area) BETWEEN 1 AND 200),
 capacity_note TEXT NOT NULL CHECK(length(capacity_note) BETWEEN 1 AND 400),
 verified_at INTEGER NOT NULL CHECK(typeof(verified_at)='integer' AND verified_at > 0),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS triage_decisions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES assistance_triage_requests(id) ON DELETE RESTRICT,
 coordinator_subject TEXT NOT NULL CHECK(length(coordinator_subject) BETWEEN 8 AND 120),
 ministry_id TEXT REFERENCES ministry_profiles(id) ON DELETE RESTRICT,
 rationale TEXT NOT NULL CHECK(length(rationale) BETWEEN 1 AND 800),
 autonomous INTEGER NOT NULL CHECK(autonomous=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS assistance_triage_referrals(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL REFERENCES assistance_triage_requests(id) ON DELETE RESTRICT,
 ministry_id TEXT NOT NULL REFERENCES ministry_profiles(id) ON DELETE RESTRICT,
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 shared_fields_json TEXT NOT NULL CHECK(json_valid(shared_fields_json) AND length(shared_fields_json)<=2000),
 status TEXT NOT NULL CHECK(status IN (
  'PENDING_CONSENT','APPROVED','DECLINED','WITHDRAWN','ACCEPTED'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS assistance_triage_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'SUBMIT_REQUEST','PUBLISH_MINISTRY','RECORD_TRIAGE','CREATE_REFERRAL','DECIDE_REFERRAL'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS assistance_triage_command_immutable_update
BEFORE UPDATE ON assistance_triage_commands
BEGIN
  SELECT RAISE(ABORT,'ASSISTANCE_TRIAGE_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS assistance_triage_command_immutable_delete
BEFORE DELETE ON assistance_triage_commands
BEGIN
  SELECT RAISE(ABORT,'ASSISTANCE_TRIAGE_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS assistance_triage_request_status
ON assistance_triage_requests(parish_id,status);

CREATE INDEX IF NOT EXISTS ministry_profile_parish
ON ministry_profiles(parish_id,status);

CREATE INDEX IF NOT EXISTS triage_decision_request
ON triage_decisions(request_id,status);

CREATE INDEX IF NOT EXISTS assistance_triage_referral_request
ON assistance_triage_referrals(request_id,status);

CREATE INDEX IF NOT EXISTS assistance_triage_schema_v1
ON assistance_triage_requests(id);
