CREATE TABLE IF NOT EXISTS ecclesiastical_archives(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 holding_summary TEXT NOT NULL CHECK(length(holding_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS archive_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 archive_id TEXT NOT NULL REFERENCES ecclesiastical_archives(id) ON DELETE RESTRICT,
 public_reference TEXT NOT NULL CHECK(length(public_reference) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 provenance_summary TEXT NOT NULL CHECK(length(provenance_summary) BETWEEN 1 AND 800),
 access_class TEXT NOT NULL CHECK(access_class IN ('PUBLIC','AUTHORIZED','RESTRICTED')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','VERIFIED_PUBLIC','RESTRICTED','WITHDRAWN')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 source_image_hash TEXT NOT NULL CHECK(length(source_image_hash)=64 AND source_image_hash NOT GLOB '*[^0-9a-f]*'),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(archive_id,public_reference)
);

CREATE TABLE IF NOT EXISTS transcription_segments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 document_id TEXT NOT NULL REFERENCES archive_documents(id) ON DELETE RESTRICT,
 region_label TEXT NOT NULL CHECK(length(region_label) BETWEEN 1 AND 80),
 method_label TEXT NOT NULL CHECK(method_label IN ('OCR','HUMAN','OCR_THEN_HUMAN')),
 text_summary TEXT NOT NULL CHECK(length(text_summary) BETWEEN 1 AND 800),
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 source_image_hash TEXT NOT NULL CHECK(length(source_image_hash)=64 AND source_image_hash NOT GLOB '*[^0-9a-f]*'),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','HUMAN_VERIFIED','PUBLISHED','CORRECTED')),
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version>=1),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_assertions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 document_id TEXT NOT NULL REFERENCES archive_documents(id) ON DELETE RESTRICT,
 segment_id TEXT REFERENCES transcription_segments(id) ON DELETE RESTRICT,
 assertion_summary TEXT NOT NULL CHECK(length(assertion_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('CANDIDATE','REVIEWED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_inconsistencies(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 document_id TEXT NOT NULL REFERENCES archive_documents(id) ON DELETE RESTRICT,
 left_assertion_id TEXT NOT NULL REFERENCES archive_assertions(id) ON DELETE RESTRICT,
 right_assertion_id TEXT NOT NULL REFERENCES archive_assertions(id) ON DELETE RESTRICT,
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 presented_as_fact INTEGER NOT NULL CHECK(presented_as_fact=0),
 status TEXT NOT NULL CHECK(status IN ('CANDIDATE','CLASSIFIED','RESOLVED','DISMISSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS archive_verification_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 subject_type TEXT NOT NULL CHECK(subject_type IN ('SEGMENT','INCONSISTENCY')),
 subject_id TEXT NOT NULL CHECK(length(subject_id) BETWEEN 8 AND 80),
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 decision TEXT NOT NULL CHECK(decision IN ('VERIFY','CORRECT','CLASSIFY','RESOLVE','DISMISS')),
 rationale TEXT NOT NULL CHECK(length(rationale) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ecclesiastical_archive_verification_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_ARCHIVE','PUBLISH_DOCUMENT','CREATE_SEGMENT','VERIFY_SEGMENT','CREATE_INCONSISTENCY','CLASSIFY_INCONSISTENCY'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS eav_command_immutable_update
BEFORE UPDATE ON ecclesiastical_archive_verification_commands
BEGIN
  SELECT RAISE(ABORT,'EAV_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS eav_command_immutable_delete
BEFORE DELETE ON ecclesiastical_archive_verification_commands
BEGIN
  SELECT RAISE(ABORT,'EAV_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS ecclesiastical_archive_status
ON ecclesiastical_archives(status);

CREATE INDEX IF NOT EXISTS archive_document_archive
ON archive_documents(archive_id,access_class,status);

CREATE INDEX IF NOT EXISTS transcription_segment_document
ON transcription_segments(document_id,status);

CREATE INDEX IF NOT EXISTS archive_assertion_document
ON archive_assertions(document_id,status);

CREATE INDEX IF NOT EXISTS archive_inconsistency_document
ON archive_inconsistencies(document_id,status);

CREATE INDEX IF NOT EXISTS archive_verification_subject
ON archive_verification_reviews(subject_type,subject_id);

CREATE INDEX IF NOT EXISTS ecclesiastical_archive_verification_schema_v1
ON ecclesiastical_archives(id);
