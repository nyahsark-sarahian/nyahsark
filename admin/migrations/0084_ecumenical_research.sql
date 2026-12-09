CREATE TABLE IF NOT EXISTS ecumenical_projects(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 owner_subject TEXT NOT NULL CHECK(length(owner_subject) BETWEEN 8 AND 120),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 topic_summary TEXT NOT NULL CHECK(length(topic_summary) BETWEEN 1 AND 800),
 traditions_json TEXT NOT NULL CHECK(json_valid(traditions_json) AND length(traditions_json)<=1000),
 status TEXT NOT NULL CHECK(status IN ('OPEN','IN_REVIEW','BLOCKED','PUBLISHED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ecumenical_sources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 tradition_label TEXT NOT NULL CHECK(length(tradition_label) BETWEEN 1 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 issuer_label TEXT NOT NULL CHECK(length(issuer_label) BETWEEN 1 AND 160),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 locator TEXT NOT NULL CHECK(length(locator) BETWEEN 1 AND 200),
 verified INTEGER NOT NULL CHECK(verified IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS ecumenical_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES ecumenical_projects(id) ON DELETE RESTRICT,
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 tradition_scope TEXT NOT NULL CHECK(length(tradition_scope) BETWEEN 1 AND 80),
 decision TEXT NOT NULL CHECK(decision IN ('APPROVE','RETURN','OBJECT')),
 rationale TEXT NOT NULL CHECK(length(rationale) BETWEEN 1 AND 800),
 status TEXT NOT NULL CHECK(status IN ('RECORDED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS ecumenical_research_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('OPEN_PROJECT','PUBLISH_SOURCE','RECORD_REVIEW')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS ecumenical_research_command_immutable_update
BEFORE UPDATE ON ecumenical_research_commands
BEGIN
  SELECT RAISE(ABORT,'ECUMENICAL_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS ecumenical_research_command_immutable_delete
BEFORE DELETE ON ecumenical_research_commands
BEGIN
  SELECT RAISE(ABORT,'ECUMENICAL_RESEARCH_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS ecumenical_project_owner
ON ecumenical_projects(owner_subject,status);

CREATE INDEX IF NOT EXISTS ecumenical_source_tradition
ON ecumenical_sources(tradition_label,status);

CREATE INDEX IF NOT EXISTS ecumenical_review_project
ON ecumenical_reviews(project_id,decision);

CREATE INDEX IF NOT EXISTS ecumenical_research_schema_v1
ON ecumenical_projects(id);
