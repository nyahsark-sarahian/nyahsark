CREATE TABLE IF NOT EXISTS ethics_projects(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 question_summary TEXT NOT NULL CHECK(length(question_summary) BETWEEN 1 AND 800),
 boundary_note TEXT NOT NULL CHECK(length(boundary_note) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','CLOSED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS magisterial_documents(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 authority_level TEXT NOT NULL CHECK(authority_level IN (
  'MAGISTERIUM','COUNCIL','PAPAL','DICASTERY','CATECHISM','OTHER'
 )),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 locator TEXT NOT NULL CHECK(length(locator) BETWEEN 1 AND 200),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','SUPERSEDED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS ethics_comparisons(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES ethics_projects(id) ON DELETE RESTRICT,
 created_by_subject TEXT NOT NULL CHECK(length(created_by_subject) BETWEEN 8 AND 120),
 document_ids_json TEXT NOT NULL CHECK(json_valid(document_ids_json) AND length(document_ids_json)<=1000),
 comparison_summary TEXT NOT NULL CHECK(length(comparison_summary) BETWEEN 1 AND 800),
 unresolved_conflict INTEGER NOT NULL CHECK(unresolved_conflict IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','RECORDED','BLOCKED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ethics_research_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('CREATE_PROJECT','PUBLISH_DOCUMENT','COMPARE')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS ethics_research_command_immutable_update
BEFORE UPDATE ON ethics_research_commands
BEGIN
  SELECT RAISE(ABORT,'ETHICS_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS ethics_research_command_immutable_delete
BEFORE DELETE ON ethics_research_commands
BEGIN
  SELECT RAISE(ABORT,'ETHICS_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS ethics_project_owner_status
ON ethics_projects(owner_subject,status);

CREATE INDEX IF NOT EXISTS magisterial_document_status
ON magisterial_documents(status,authority_level);

CREATE INDEX IF NOT EXISTS ethics_comparison_project
ON ethics_comparisons(project_id,status);

CREATE INDEX IF NOT EXISTS ethics_research_schema_v1
ON ethics_projects(id);
