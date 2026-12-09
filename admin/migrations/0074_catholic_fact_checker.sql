CREATE TABLE IF NOT EXISTS fact_claims(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 submitter_subject TEXT NOT NULL CHECK(length(submitter_subject) BETWEEN 8 AND 120),
 claim_text TEXT NOT NULL CHECK(length(claim_text) BETWEEN 1 AND 800),
 context_note TEXT NOT NULL DEFAULT '' CHECK(length(context_note)<=400),
 status TEXT NOT NULL CHECK(status IN ('SUBMITTED','IN_REVIEW','RESOLVED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS authority_sources(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 160),
 locator TEXT NOT NULL CHECK(length(locator) BETWEEN 1 AND 200),
 provenance_summary TEXT NOT NULL CHECK(length(provenance_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','PUBLISHED','ARCHIVED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS fact_reviews(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 claim_id TEXT NOT NULL REFERENCES fact_claims(id) ON DELETE RESTRICT,
 reviewer_subject TEXT NOT NULL CHECK(length(reviewer_subject) BETWEEN 8 AND 120),
 evidence_stance TEXT NOT NULL CHECK(evidence_stance IN (
  'SUPPORTING','CONTRADICTORY','MIXED','INSUFFICIENT'
 )),
 authority_source_id TEXT REFERENCES authority_sources(id) ON DELETE RESTRICT,
 decision_summary TEXT NOT NULL CHECK(length(decision_summary) BETWEEN 1 AND 800),
 uncertainty_note TEXT NOT NULL DEFAULT '' CHECK(length(uncertainty_note)<=400),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','RECORDED','PUBLISHED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS fact_checker_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('SUBMIT_CLAIM','PUBLISH_SOURCE','RECORD_REVIEW')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS fact_checker_command_immutable_update
BEFORE UPDATE ON fact_checker_commands
BEGIN
  SELECT RAISE(ABORT,'FACT_CHECKER_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS fact_checker_command_immutable_delete
BEFORE DELETE ON fact_checker_commands
BEGIN
  SELECT RAISE(ABORT,'FACT_CHECKER_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS fact_claim_status
ON fact_claims(status,created_at);

CREATE INDEX IF NOT EXISTS authority_source_status
ON authority_sources(status);

CREATE INDEX IF NOT EXISTS fact_review_claim_status
ON fact_reviews(claim_id,status);

CREATE INDEX IF NOT EXISTS fact_checker_schema_v1
ON fact_claims(id);
