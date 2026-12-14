-- OFF-38 / donor support: receipt correction, consent/data request, complaint resolution.
-- Catholic-only. Live email stays off. Financial records are never erased by support actions.

CREATE TABLE IF NOT EXISTS offertory_donor_support_cases(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 account_subject TEXT NOT NULL CHECK(length(account_subject) BETWEEN 8 AND 120),
 category TEXT NOT NULL CHECK(category IN (
  'RECEIPT_CORRECTION','CONSENT_DATA_REQUEST','COMPLAINT','GENERAL'
 )),
 subject_summary TEXT NOT NULL CHECK(length(subject_summary) BETWEEN 4 AND 160),
 details_summary TEXT NOT NULL CHECK(length(details_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','RESOLVED','CLOSED')),
 donation_reference TEXT CHECK(donation_reference IS NULL OR length(donation_reference) BETWEEN 8 AND 80),
 receipt_version INTEGER CHECK(receipt_version IS NULL OR (typeof(receipt_version)='integer' AND receipt_version>=1)),
 financial_record_erased INTEGER NOT NULL DEFAULT 0 CHECK(financial_record_erased=0),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 live_email_sent INTEGER NOT NULL DEFAULT 0 CHECK(live_email_sent=0),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_donor_support_messages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT NOT NULL REFERENCES offertory_donor_support_cases(id) ON DELETE RESTRICT,
 author_role TEXT NOT NULL CHECK(author_role IN ('DONOR','STAFF')),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 400),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS offertory_donor_support_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT REFERENCES offertory_donor_support_cases(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('OPEN_CASE','ADD_MESSAGE','RESOLVE_CASE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS offertory_donor_support_command_immutable_update
BEFORE UPDATE ON offertory_donor_support_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONOR_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS offertory_donor_support_command_immutable_delete
BEFORE DELETE ON offertory_donor_support_commands
BEGIN
  SELECT RAISE(ABORT,'OFFERTORY_DONOR_SUPPORT_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS offertory_donor_support_case_subject
ON offertory_donor_support_cases(account_subject,created_at DESC);

CREATE INDEX IF NOT EXISTS offertory_donor_support_message_case
ON offertory_donor_support_messages(case_id,created_at ASC);

CREATE INDEX IF NOT EXISTS offertory_donor_support_schema_v1
ON offertory_donor_support_cases(status);
