CREATE TABLE IF NOT EXISTS curial_matters(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','APPROVED','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS curial_document_drafts(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 matter_id TEXT NOT NULL REFERENCES curial_matters(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','IN_REVIEW','APPROVED','EXPORTED')),
 represented_as_issued INTEGER NOT NULL CHECK(represented_as_issued=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS curial_draft_revisions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 draft_id TEXT NOT NULL REFERENCES curial_document_drafts(id) ON DELETE RESTRICT,
 revision_number INTEGER NOT NULL CHECK(typeof(revision_number)='integer' AND revision_number>=1),
 author_subject TEXT NOT NULL CHECK(length(author_subject) BETWEEN 8 AND 120),
 body_summary TEXT NOT NULL CHECK(length(body_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(draft_id,revision_number)
);

CREATE TABLE IF NOT EXISTS curial_precedent_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 issuer_label TEXT NOT NULL CHECK(length(issuer_label) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 effective_status TEXT NOT NULL CHECK(effective_status IN ('EFFECTIVE','SUPERSEDED','WITHDRAWN')),
 binding_determination INTEGER NOT NULL CHECK(binding_determination=0),
 status TEXT NOT NULL CHECK(status IN ('PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS curial_check_findings(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 draft_id TEXT NOT NULL REFERENCES curial_document_drafts(id) ON DELETE RESTRICT,
 finding_type TEXT NOT NULL CHECK(finding_type IN ('CITATION','TERMINOLOGY')),
 finding_summary TEXT NOT NULL CHECK(length(finding_summary) BETWEEN 1 AND 800),
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('OPEN','ACCEPTED','EDITED','DISMISSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS curial_drafting_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'OPEN_MATTER','CREATE_DRAFT','ADD_REVISION','PUBLISH_PRECEDENT','CREATE_FINDING','RESOLVE_FINDING'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS curial_drafting_command_immutable_update
BEFORE UPDATE ON curial_drafting_commands
BEGIN
  SELECT RAISE(ABORT,'CURIAL_DRAFTING_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS curial_drafting_command_immutable_delete
BEFORE DELETE ON curial_drafting_commands
BEGIN
  SELECT RAISE(ABORT,'CURIAL_DRAFTING_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS curial_matter_status
ON curial_matters(status);

CREATE INDEX IF NOT EXISTS curial_draft_matter
ON curial_document_drafts(matter_id,status);

CREATE INDEX IF NOT EXISTS curial_revision_draft
ON curial_draft_revisions(draft_id,revision_number);

CREATE INDEX IF NOT EXISTS curial_precedent_status
ON curial_precedent_documents(effective_status,status);

CREATE INDEX IF NOT EXISTS curial_finding_draft
ON curial_check_findings(draft_id,status);

CREATE INDEX IF NOT EXISTS curial_drafting_schema_v1
ON curial_matters(id);
