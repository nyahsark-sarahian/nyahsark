-- BE-MW-05: Public MyWorks opportunity discovery list (v5).
-- OPEN opportunities may be published to a public projection.
-- Public reads never expose volunteer subjects or accommodation notes.
-- No AI eligibility. No live payment.

CREATE TABLE IF NOT EXISTS myworks_opportunity_public_listings(
 opportunity_id TEXT PRIMARY KEY REFERENCES myworks_mercy_opportunities(id) ON DELETE RESTRICT,
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 2 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 work_category TEXT NOT NULL CHECK(work_category IN ('CORPORAL','SPIRITUAL')),
 summary TEXT NOT NULL CHECK(length(summary) BETWEEN 1 AND 400),
 capacity INTEGER NOT NULL CHECK(typeof(capacity)='integer' AND capacity>=1 AND capacity<=10000),
 signup_count INTEGER NOT NULL CHECK(typeof(signup_count)='integer' AND signup_count>=0),
 status TEXT NOT NULL CHECK(status IN ('PUBLISHED','WITHDRAWN')),
 faith_scope TEXT NOT NULL DEFAULT 'CATHOLIC' CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 published_at INTEGER NOT NULL DEFAULT(unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS myworks_opportunity_public_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_PUBLIC','WITHDRAW_PUBLIC','LIST_PUBLIC','GET_PUBLIC'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS myworks_opportunity_public_command_immutable_update
BEFORE UPDATE ON myworks_opportunity_public_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_OPPORTUNITY_PUBLIC_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS myworks_opportunity_public_command_immutable_delete
BEFORE DELETE ON myworks_opportunity_public_commands
BEGIN
  SELECT RAISE(ABORT,'MYWORKS_OPPORTUNITY_PUBLIC_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS myworks_opportunity_public_category
ON myworks_opportunity_public_listings(work_category,status,title);

CREATE INDEX IF NOT EXISTS myworks_opportunity_public_schema_v1
ON myworks_opportunity_public_listings(opportunity_id);
