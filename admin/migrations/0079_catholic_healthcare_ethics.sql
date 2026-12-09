CREATE TABLE IF NOT EXISTS health_ethics_projects(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 question_summary TEXT NOT NULL CHECK(length(question_summary) BETWEEN 1 AND 800),
 deidentified INTEGER NOT NULL CHECK(deidentified=1),
 clinical_advice INTEGER NOT NULL CHECK(clinical_advice=0),
 boundary_note TEXT NOT NULL CHECK(length(boundary_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','BLOCKED','CLOSED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS healthcare_directives(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 issuer_label TEXT NOT NULL CHECK(length(issuer_label) BETWEEN 1 AND 160),
 jurisdiction_code TEXT NOT NULL CHECK(length(jurisdiction_code) BETWEEN 2 AND 16),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 effective_from INTEGER NOT NULL CHECK(typeof(effective_from)='integer' AND effective_from > 0),
 effective_to INTEGER CHECK(effective_to IS NULL OR (typeof(effective_to)='integer' AND effective_to > 0)),
 content_checksum TEXT NOT NULL CHECK(length(content_checksum)=64 AND content_checksum NOT GLOB '*[^0-9a-f]*'),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','SUPERSEDED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS health_ethics_findings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES health_ethics_projects(id) ON DELETE RESTRICT,
 directive_id TEXT REFERENCES healthcare_directives(id) ON DELETE RESTRICT,
 teaching_citation TEXT NOT NULL CHECK(length(teaching_citation) BETWEEN 1 AND 200),
 finding_summary TEXT NOT NULL CHECK(length(finding_summary) BETWEEN 1 AND 800),
 uncertainty_note TEXT NOT NULL CHECK(length(uncertainty_note) BETWEEN 1 AND 400),
 unresolved_review INTEGER NOT NULL CHECK(unresolved_review IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','RECORDED','BLOCKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS health_ethics_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_PROJECT','PUBLISH_DIRECTIVE','RECORD_FINDING')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS health_ethics_command_immutable_update
BEFORE UPDATE ON health_ethics_commands
BEGIN
  SELECT RAISE(ABORT,'HEALTH_ETHICS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS health_ethics_command_immutable_delete
BEFORE DELETE ON health_ethics_commands
BEGIN
  SELECT RAISE(ABORT,'HEALTH_ETHICS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS health_ethics_project_owner
ON health_ethics_projects(owner_subject,status);

CREATE INDEX IF NOT EXISTS healthcare_directive_status
ON healthcare_directives(status,jurisdiction_code);

CREATE INDEX IF NOT EXISTS health_ethics_finding_project
ON health_ethics_findings(project_id,status);

CREATE INDEX IF NOT EXISTS health_ethics_schema_v1
ON health_ethics_projects(id);
