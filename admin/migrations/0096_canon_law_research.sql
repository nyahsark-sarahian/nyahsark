CREATE TABLE IF NOT EXISTS canon_sources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 version_label TEXT NOT NULL CHECK(length(version_label) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN ('VERIFIED','SUPERSEDED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS canon_provisions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 source_id TEXT NOT NULL REFERENCES canon_sources(id) ON DELETE RESTRICT,
 citation_label TEXT NOT NULL CHECK(length(citation_label) BETWEEN 1 AND 160),
 topic_label TEXT NOT NULL CHECK(length(topic_label) BETWEEN 1 AND 160),
 snippet_summary TEXT NOT NULL CHECK(length(snippet_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','SUPERSEDED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS canon_search_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 query_text TEXT NOT NULL CHECK(length(query_text) BETWEEN 1 AND 200),
 jurisdiction_label TEXT CHECK(jurisdiction_label IS NULL OR length(jurisdiction_label) BETWEEN 1 AND 160),
 as_of_label TEXT CHECK(as_of_label IS NULL OR length(as_of_label) BETWEEN 1 AND 40),
 result_count INTEGER NOT NULL CHECK(typeof(result_count)='integer' AND result_count>=0),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS canon_jurisprudence_records(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 tribunal_label TEXT NOT NULL CHECK(length(tribunal_label) BETWEEN 1 AND 160),
 decision_date_label TEXT NOT NULL CHECK(length(decision_date_label) BETWEEN 1 AND 40),
 procedural_posture TEXT NOT NULL CHECK(length(procedural_posture) BETWEEN 1 AND 160),
 stable_locator TEXT NOT NULL CHECK(length(stable_locator) BETWEEN 1 AND 200),
 treatment_summary TEXT NOT NULL CHECK(length(treatment_summary) BETWEEN 1 AND 800),
 access_class TEXT NOT NULL CHECK(access_class IN ('LICENSED','PRIVATE')),
 status TEXT NOT NULL CHECK(status IN ('PUBLISHED','COMPARTMENTED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS canon_research_matters(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 document_version_label TEXT NOT NULL CHECK(length(document_version_label) BETWEEN 1 AND 80),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','CLOSED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS canon_issue_flags(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 matter_id TEXT NOT NULL REFERENCES canon_research_matters(id) ON DELETE RESTRICT,
 issue_summary TEXT NOT NULL CHECK(length(issue_summary) BETWEEN 1 AND 800),
 evidence_summary TEXT NOT NULL CHECK(length(evidence_summary) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('OPEN','ACCEPTED','EDITED','DISMISSED','ESCALATED')),
 is_finding INTEGER NOT NULL CHECK(is_finding=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS canon_law_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_SOURCE','ADD_PROVISION','SEARCH_CORPUS','PUBLISH_JURISPRUDENCE',
  'OPEN_MATTER','CREATE_ISSUE_FLAG','DISPOSE_ISSUE_FLAG'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS canon_law_command_immutable_update
BEFORE UPDATE ON canon_law_commands
BEGIN
  SELECT RAISE(ABORT,'CANON_LAW_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS canon_law_command_immutable_delete
BEFORE DELETE ON canon_law_commands
BEGIN
  SELECT RAISE(ABORT,'CANON_LAW_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS canon_source_status
ON canon_sources(status);

CREATE INDEX IF NOT EXISTS canon_provision_source
ON canon_provisions(source_id,status);

CREATE INDEX IF NOT EXISTS canon_search_run_created
ON canon_search_runs(created_at);

CREATE INDEX IF NOT EXISTS canon_jurisprudence_access
ON canon_jurisprudence_records(access_class,status);

CREATE INDEX IF NOT EXISTS canon_matter_status
ON canon_research_matters(status);

CREATE INDEX IF NOT EXISTS canon_issue_matter
ON canon_issue_flags(matter_id,status);

CREATE INDEX IF NOT EXISTS canon_law_schema_v1
ON canon_sources(id);
