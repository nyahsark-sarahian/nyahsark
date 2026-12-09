CREATE TABLE IF NOT EXISTS translation_source_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 source_language TEXT NOT NULL CHECK(length(source_language) BETWEEN 2 AND 16),
 rights_status TEXT NOT NULL CHECK(rights_status IN ('CLEARED','RESTRICTED','UNKNOWN')),
 content_checksum TEXT NOT NULL CHECK(length(content_checksum)=64 AND content_checksum NOT GLOB '*[^0-9a-f]*'),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','READY','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS translation_projects(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 source_document_id TEXT NOT NULL REFERENCES translation_source_documents(id) ON DELETE RESTRICT,
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 target_language TEXT NOT NULL CHECK(length(target_language) BETWEEN 2 AND 16),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','BLOCKED','APPROVED','WITHDRAWN')),
 machine_draft INTEGER NOT NULL CHECK(machine_draft IN (0,1)),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS translation_segments(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES translation_projects(id) ON DELETE RESTRICT,
 segment_order INTEGER NOT NULL CHECK(typeof(segment_order)='integer' AND segment_order BETWEEN 1 AND 100000),
 source_text TEXT NOT NULL CHECK(length(source_text) BETWEEN 1 AND 2000),
 source_hash TEXT NOT NULL CHECK(length(source_hash)=64 AND source_hash NOT GLOB '*[^0-9a-f]*'),
 target_text TEXT NOT NULL CHECK(length(target_text) BETWEEN 0 AND 2000),
 target_version INTEGER NOT NULL CHECK(typeof(target_version)='integer' AND target_version BETWEEN 1 AND 100000),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','FLAGGED','RESOLVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(project_id,segment_order)
);

CREATE TABLE IF NOT EXISTS translation_terminology_entries(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 termbase_version TEXT NOT NULL CHECK(length(termbase_version) BETWEEN 1 AND 40),
 source_term TEXT NOT NULL CHECK(length(source_term) BETWEEN 1 AND 120),
 target_term TEXT NOT NULL CHECK(length(target_term) BETWEEN 1 AND 120),
 context_note TEXT NOT NULL CHECK(length(context_note) BETWEEN 1 AND 400),
 risk_level TEXT NOT NULL CHECK(risk_level IN ('LOW','MEDIUM','HIGH')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','APPROVED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(termbase_version,source_term,target_term)
);

CREATE TABLE IF NOT EXISTS translation_issues(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES translation_projects(id) ON DELETE RESTRICT,
 segment_id TEXT NOT NULL REFERENCES translation_segments(id) ON DELETE RESTRICT,
 issue_type TEXT NOT NULL CHECK(issue_type IN (
  'OMISSION','ADDITION','AMBIGUITY','MISTRANSLATION','THEOLOGICAL_RISK','OTHER'
 )),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 risk_level TEXT NOT NULL CHECK(risk_level IN ('LOW','MEDIUM','HIGH')),
 status TEXT NOT NULL CHECK(status IN ('OPEN','RESOLVED','WAIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS translation_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'REGISTER_SOURCE','OPEN_PROJECT','COMPARE_TERM','FLAG_ISSUE','RESOLVE_ISSUE'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS translation_command_immutable_update
BEFORE UPDATE ON translation_commands
BEGIN
  SELECT RAISE(ABORT,'TRANSLATION_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS translation_command_immutable_delete
BEFORE DELETE ON translation_commands
BEGIN
  SELECT RAISE(ABORT,'TRANSLATION_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS translation_source_status
ON translation_source_documents(status,rights_status);

CREATE INDEX IF NOT EXISTS translation_project_owner
ON translation_projects(owner_subject,status);

CREATE INDEX IF NOT EXISTS translation_segment_project
ON translation_segments(project_id,segment_order);

CREATE INDEX IF NOT EXISTS translation_term_version
ON translation_terminology_entries(termbase_version,status);

CREATE INDEX IF NOT EXISTS translation_issue_project
ON translation_issues(project_id,status);

CREATE INDEX IF NOT EXISTS translation_schema_v1
ON translation_source_documents(id);
