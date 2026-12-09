CREATE TABLE IF NOT EXISTS tribunal_cases(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 tribunal_id TEXT NOT NULL CHECK(length(tribunal_id) BETWEEN 8 AND 80),
 public_ref TEXT NOT NULL CHECK(length(public_ref) BETWEEN 8 AND 40),
 case_type TEXT NOT NULL CHECK(case_type IN (
  'NULLITY','DISPENSATION','ADMINISTRATIVE','OTHER'
 )),
 procedural_status TEXT NOT NULL CHECK(procedural_status IN (
  'INTAKE','PENDING','IN_PROGRESS','AWAITING_PARTY','DECIDED','CLOSED','WITHDRAWN'
 )),
 disclosure_label TEXT NOT NULL CHECK(length(disclosure_label) BETWEEN 1 AND 120),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(tribunal_id,public_ref)
);

CREATE TABLE IF NOT EXISTS tribunal_case_grants(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT NOT NULL REFERENCES tribunal_cases(id) ON DELETE RESTRICT,
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 8 AND 120),
 role TEXT NOT NULL CHECK(role IN (
  'PARTY','REPRESENTATIVE','TRIBUNAL_STAFF','OBSERVER'
 )),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(case_id,subject,role)
);

CREATE TABLE IF NOT EXISTS tribunal_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT NOT NULL REFERENCES tribunal_cases(id) ON DELETE RESTRICT,
 uploaded_by_subject TEXT NOT NULL CHECK(length(uploaded_by_subject) BETWEEN 8 AND 120),
 document_type TEXT NOT NULL CHECK(document_type IN (
  'PETITION','MANDATE','EVIDENCE','DECREE','CORRESPONDENCE','OTHER'
 )),
 file_name TEXT NOT NULL CHECK(length(file_name) BETWEEN 1 AND 160),
 content_checksum TEXT NOT NULL CHECK(length(content_checksum)=64 AND content_checksum NOT GLOB '*[^0-9a-f]*'),
 version_label TEXT NOT NULL CHECK(length(version_label) BETWEEN 1 AND 40),
 scan_status TEXT NOT NULL CHECK(scan_status IN ('QUEUED','CLEAN','REJECTED')),
 disclosure_state TEXT NOT NULL CHECK(disclosure_state IN ('PRIVATE','PARTY_VISIBLE','STAFF_ONLY')),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','REJECTED','SUPERSEDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS tribunal_status_events(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 case_id TEXT NOT NULL REFERENCES tribunal_cases(id) ON DELETE RESTRICT,
 procedural_status TEXT NOT NULL CHECK(procedural_status IN (
  'INTAKE','PENDING','IN_PROGRESS','AWAITING_PARTY','DECIDED','CLOSED','WITHDRAWN'
 )),
 disclosure_label TEXT NOT NULL CHECK(length(disclosure_label) BETWEEN 1 AND 120),
 notification_status TEXT NOT NULL CHECK(notification_status IN ('QUEUED','SENT_QUEUED')),
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS tribunal_tracker_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'OPEN_CASE','GRANT_ACCESS','SUBMIT_DOCUMENT','RECORD_STATUS'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS tribunal_tracker_command_immutable_update
BEFORE UPDATE ON tribunal_tracker_commands
BEGIN
  SELECT RAISE(ABORT,'TRIBUNAL_TRACKER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS tribunal_tracker_command_immutable_delete
BEFORE DELETE ON tribunal_tracker_commands
BEGIN
  SELECT RAISE(ABORT,'TRIBUNAL_TRACKER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS tribunal_case_tribunal_status
ON tribunal_cases(tribunal_id,status);

CREATE INDEX IF NOT EXISTS tribunal_grant_subject
ON tribunal_case_grants(subject,status);

CREATE INDEX IF NOT EXISTS tribunal_document_case
ON tribunal_documents(case_id,status);

CREATE INDEX IF NOT EXISTS tribunal_status_case
ON tribunal_status_events(case_id,created_at);

CREATE INDEX IF NOT EXISTS tribunal_tracker_schema_v1
ON tribunal_cases(id);
