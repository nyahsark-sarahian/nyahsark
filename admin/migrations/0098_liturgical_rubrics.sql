CREATE TABLE IF NOT EXISTS liturgy_norms(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 celebration_label TEXT NOT NULL CHECK(length(celebration_label) BETWEEN 1 AND 160),
 rite_label TEXT NOT NULL CHECK(length(rite_label) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 edition_label TEXT NOT NULL CHECK(length(edition_label) BETWEEN 1 AND 80),
 authority_label TEXT NOT NULL CHECK(length(authority_label) BETWEEN 1 AND 160),
 effective_status TEXT NOT NULL CHECK(effective_status IN ('EFFECTIVE','SUPERSEDED','WITHDRAWN')),
 status TEXT NOT NULL CHECK(status IN ('VERIFIED','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug)
);

CREATE TABLE IF NOT EXISTS liturgy_rubric_passages(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 norm_id TEXT NOT NULL REFERENCES liturgy_norms(id) ON DELETE RESTRICT,
 locator_label TEXT NOT NULL CHECK(length(locator_label) BETWEEN 1 AND 160),
 passage_summary TEXT NOT NULL CHECK(length(passage_summary) BETWEEN 1 AND 800),
 limitations_summary TEXT NOT NULL CHECK(length(limitations_summary) BETWEEN 1 AND 400),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','WITHDRAWN')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS liturgy_applicability_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 celebration_label TEXT NOT NULL CHECK(length(celebration_label) BETWEEN 1 AND 160),
 rite_label TEXT NOT NULL CHECK(length(rite_label) BETWEEN 1 AND 160),
 jurisdiction_label TEXT NOT NULL CHECK(length(jurisdiction_label) BETWEEN 1 AND 160),
 date_label TEXT NOT NULL CHECK(length(date_label) BETWEEN 1 AND 40),
 silent_jurisdiction INTEGER NOT NULL CHECK(silent_jurisdiction=0),
 human_confirmed INTEGER NOT NULL CHECK(human_confirmed IN (0,1)),
 status TEXT NOT NULL CHECK(status IN ('CANDIDATE','CONFIRMED','REJECTED')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS liturgy_celebration_plans(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 public_slug TEXT NOT NULL CHECK(length(public_slug) BETWEEN 3 AND 80),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
 celebration_label TEXT NOT NULL CHECK(length(celebration_label) BETWEEN 1 AND 160),
 version_number INTEGER NOT NULL CHECK(typeof(version_number)='integer' AND version_number>=1),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','IN_REVIEW','APPROVED','ARCHIVED')),
 validity_guaranteed INTEGER NOT NULL CHECK(validity_guaranteed=0),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(public_slug,version_number)
);

CREATE TABLE IF NOT EXISTS liturgy_plan_items(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 plan_id TEXT NOT NULL REFERENCES liturgy_celebration_plans(id) ON DELETE RESTRICT,
 item_summary TEXT NOT NULL CHECK(length(item_summary) BETWEEN 1 AND 400),
 assignee_subject TEXT CHECK(assignee_subject IS NULL OR length(assignee_subject) BETWEEN 8 AND 120),
 status TEXT NOT NULL CHECK(status IN ('PENDING','ASSIGNED','DONE')),
 faith_scope TEXT NOT NULL CHECK(faith_scope='CATHOLIC'),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS liturgy_rubrics_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN (
  'PUBLISH_NORM','ADD_RUBRIC_PASSAGE','RUN_APPLICABILITY','CONFIRM_APPLICABILITY',
  'CREATE_PLAN','ADD_PLAN_ITEM','APPROVE_PLAN'
 )),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=8000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS liturgy_rubrics_command_immutable_update
BEFORE UPDATE ON liturgy_rubrics_commands
BEGIN
  SELECT RAISE(ABORT,'LITURGY_RUBRICS_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS liturgy_rubrics_command_immutable_delete
BEFORE DELETE ON liturgy_rubrics_commands
BEGIN
  SELECT RAISE(ABORT,'LITURGY_RUBRICS_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS liturgy_norm_search
ON liturgy_norms(celebration_label,rite_label,jurisdiction_label,status);

CREATE INDEX IF NOT EXISTS liturgy_rubric_norm
ON liturgy_rubric_passages(norm_id,status);

CREATE INDEX IF NOT EXISTS liturgy_applicability_status
ON liturgy_applicability_runs(status);

CREATE INDEX IF NOT EXISTS liturgy_plan_status
ON liturgy_celebration_plans(status);

CREATE INDEX IF NOT EXISTS liturgy_plan_item_plan
ON liturgy_plan_items(plan_id,status);

CREATE INDEX IF NOT EXISTS liturgy_rubrics_schema_v1
ON liturgy_norms(id);
