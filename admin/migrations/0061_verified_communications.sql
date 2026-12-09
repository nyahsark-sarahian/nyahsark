CREATE TABLE IF NOT EXISTS verified_announcements(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 issuer_subject TEXT NOT NULL CHECK(length(issuer_subject) BETWEEN 8 AND 120),
 public_code TEXT NOT NULL CHECK(length(public_code) BETWEEN 8 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 body_hash TEXT NOT NULL CHECK(length(body_hash)=64 AND body_hash NOT GLOB '*[^0-9a-f]*'),
 channel_label TEXT NOT NULL CHECK(length(channel_label) BETWEEN 1 AND 120),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','REVOKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_code)
);

CREATE TABLE IF NOT EXISTS verification_checks(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 announcement_id TEXT REFERENCES verified_announcements(id) ON DELETE RESTRICT,
 submitted_code TEXT NOT NULL CHECK(length(submitted_code) BETWEEN 8 AND 80),
 checker_subject TEXT NOT NULL CHECK(length(checker_subject) BETWEEN 8 AND 120),
 result TEXT NOT NULL CHECK(result IN ('AUTHENTIC','UNKNOWN','MISMATCH')),
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 400),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS impersonation_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 check_id TEXT NOT NULL REFERENCES verification_checks(id) ON DELETE RESTRICT,
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 suspicion_class TEXT NOT NULL CHECK(suspicion_class IN ('IMPERSONATION','DEEPFAKE','UNCLEAR','CLEARED')),
 note TEXT NOT NULL CHECK(length(note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('OPEN','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS verified_comms_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_cmd_id TEXT NOT NULL CHECK(length(request_cmd_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('REGISTER_ANNOUNCEMENT','CHECK','OPEN_REVIEW')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_cmd_id)
);

CREATE TRIGGER IF NOT EXISTS verified_comms_command_immutable_update
BEFORE UPDATE ON verified_comms_commands
BEGIN
  SELECT RAISE(ABORT,'VERIFIED_COMMS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS verified_comms_command_immutable_delete
BEFORE DELETE ON verified_comms_commands
BEGIN
  SELECT RAISE(ABORT,'VERIFIED_COMMS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS verified_announcement_code
ON verified_announcements(public_code,status);

CREATE INDEX IF NOT EXISTS verified_comms_schema_v1
ON verified_announcements(id);
