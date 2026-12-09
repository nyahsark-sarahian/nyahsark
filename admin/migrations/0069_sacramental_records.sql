CREATE TABLE IF NOT EXISTS sacramental_custodians(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 160),
 diocese_label TEXT NOT NULL CHECK(length(diocese_label) BETWEEN 1 AND 160),
 region_code TEXT NOT NULL CHECK(length(region_code) BETWEEN 2 AND 16),
 register_coverage TEXT NOT NULL CHECK(register_coverage IN (
  'BAPTISM','CONFIRMATION','MARRIAGE','DEATH','MULTI'
 )),
 contact_summary TEXT NOT NULL CHECK(length(contact_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS sacramental_record_requests(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 requester_subject TEXT NOT NULL CHECK(length(requester_subject) BETWEEN 8 AND 120),
 custodian_id TEXT REFERENCES sacramental_custodians(id) ON DELETE RESTRICT,
 certificate_type TEXT NOT NULL CHECK(certificate_type IN (
  'BAPTISM','CONFIRMATION','MARRIAGE','DEATH','OTHER'
 )),
 subject_given_name TEXT NOT NULL CHECK(length(subject_given_name) BETWEEN 1 AND 80),
 subject_family_name TEXT NOT NULL CHECK(length(subject_family_name) BETWEEN 1 AND 80),
 event_year INTEGER NOT NULL CHECK(typeof(event_year)='integer' AND event_year BETWEEN 1500 AND 2100),
 purpose_summary TEXT NOT NULL CHECK(length(purpose_summary) BETWEEN 1 AND 400),
 authority_basis TEXT NOT NULL CHECK(authority_basis IN (
  'SELF','PARENT_GUARDIAN','SPOUSE','LEGAL_REP','CLERGY','OTHER'
 )),
 consent_version TEXT NOT NULL CHECK(length(consent_version) BETWEEN 1 AND 40),
 status TEXT NOT NULL CHECK(status IN (
  'SUBMITTED','NEEDS_INFO','IN_REVIEW','FULFILLED','DECLINED','CANCELLED'
 )),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS sacramental_records_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('PUBLISH_CUSTODIAN','SUBMIT_REQUEST')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS sacramental_records_command_immutable_update
BEFORE UPDATE ON sacramental_records_commands
BEGIN
  SELECT RAISE(ABORT,'SACRAMENTAL_RECORDS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS sacramental_records_command_immutable_delete
BEFORE DELETE ON sacramental_records_commands
BEGIN
  SELECT RAISE(ABORT,'SACRAMENTAL_RECORDS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS sacramental_custodian_region_status
ON sacramental_custodians(region_code,status,register_coverage);

CREATE INDEX IF NOT EXISTS sacramental_request_requester_status
ON sacramental_record_requests(requester_subject,status);

CREATE INDEX IF NOT EXISTS sacramental_records_schema_v1
ON sacramental_custodians(id);
