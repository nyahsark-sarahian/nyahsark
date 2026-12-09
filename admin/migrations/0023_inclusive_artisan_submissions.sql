CREATE TABLE IF NOT EXISTS artisan_submissions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 assignment_id TEXT NOT NULL REFERENCES artisan_assignments(id) ON DELETE RESTRICT,
 participant_id TEXT NOT NULL REFERENCES artisan_participants(id) ON DELETE RESTRICT,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 status TEXT NOT NULL CHECK(status IN ('RECEIVED','IN_REVIEW','CHANGES_REQUIRED','APPROVED','REJECTED')),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=2000),
 assisted INTEGER NOT NULL DEFAULT 0 CHECK(assisted IN (0,1)),
 media_object_key TEXT CHECK(media_object_key IS NULL OR length(media_object_key) BETWEEN 8 AND 240),
 media_scan_state TEXT NOT NULL DEFAULT 'PENDING' CHECK(media_scan_state IN ('PENDING','CLEAN','BLOCKED','UNAVAILABLE')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(assignment_id,version)
);

CREATE TABLE IF NOT EXISTS artisan_qc_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 submission_id TEXT NOT NULL REFERENCES artisan_submissions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 decision TEXT NOT NULL CHECK(decision IN ('APPROVE','CHANGES_REQUIRED','REJECT')),
 feedback TEXT NOT NULL CHECK(length(feedback) BETWEEN 1 AND 4000),
 rubric_version TEXT NOT NULL CHECK(length(rubric_version) BETWEEN 1 AND 80),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TABLE IF NOT EXISTS artisan_submission_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 submission_id TEXT NOT NULL REFERENCES artisan_submissions(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE','REVIEW')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(submission_id,request_id),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS artisan_qc_review_immutable_update
BEFORE UPDATE ON artisan_qc_reviews
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_QC_REVIEW_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_qc_review_immutable_delete
BEFORE DELETE ON artisan_qc_reviews
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_QC_REVIEW_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_submission_command_immutable_update
BEFORE UPDATE ON artisan_submission_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SUBMISSION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS artisan_submission_command_immutable_delete
BEFORE DELETE ON artisan_submission_commands
BEGIN
  SELECT RAISE(ABORT,'ARTISAN_SUBMISSION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS artisan_submission_queue
ON artisan_submissions(status,created_at DESC);

CREATE INDEX IF NOT EXISTS artisan_submission_schema_v1
ON artisan_submissions(id);
