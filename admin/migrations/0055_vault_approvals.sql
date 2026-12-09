CREATE TABLE IF NOT EXISTS vault_approval_runs(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 document_id TEXT NOT NULL REFERENCES vault_documents(id) ON DELETE RESTRICT,
 version_id TEXT NOT NULL REFERENCES vault_document_versions(id) ON DELETE RESTRICT,
 version_hash TEXT NOT NULL CHECK(length(version_hash)=64 AND version_hash NOT GLOB '*[^0-9a-f]*'),
 assigned_reviewer_subject TEXT NOT NULL CHECK(length(assigned_reviewer_subject) BETWEEN 8 AND 120),
 state TEXT NOT NULL CHECK(state IN ('OPEN','DECIDED','CANCELLED')),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS vault_approval_decisions(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 run_id TEXT NOT NULL REFERENCES vault_approval_runs(id) ON DELETE RESTRICT,
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 decision TEXT NOT NULL CHECK(decision IN ('APPROVED','REJECTED')),
 reason TEXT NOT NULL CHECK(length(reason) BETWEEN 1 AND 400),
 decided_by_subject TEXT NOT NULL CHECK(length(decided_by_subject) BETWEEN 8 AND 120),
 content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(run_id)
);

CREATE TABLE IF NOT EXISTS vault_approval_commands(
 id TEXT PRIMARY KEY CHECK(length(id) BETWEEN 8 AND 80),
 project_id TEXT NOT NULL REFERENCES vault_projects(id) ON DELETE RESTRICT,
 run_id TEXT NOT NULL REFERENCES vault_approval_runs(id) ON DELETE RESTRICT,
 request_id TEXT NOT NULL CHECK(length(request_id) BETWEEN 8 AND 80),
 request_hash TEXT NOT NULL CHECK(length(request_hash)=64 AND request_hash NOT GLOB '*[^0-9a-f]*'),
 action TEXT NOT NULL CHECK(action IN ('OPEN_RUN','DECIDE_RUN')),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND length(result_json)<=4000),
 created_at INTEGER NOT NULL DEFAULT(unixepoch()),
 UNIQUE(request_id)
);

CREATE TRIGGER IF NOT EXISTS vault_approval_decision_immutable_update
BEFORE UPDATE ON vault_approval_decisions
BEGIN
  SELECT RAISE(ABORT,'VAULT_APPROVAL_DECISION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_approval_decision_immutable_delete
BEFORE DELETE ON vault_approval_decisions
BEGIN
  SELECT RAISE(ABORT,'VAULT_APPROVAL_DECISION_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_approval_command_immutable_update
BEFORE UPDATE ON vault_approval_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_APPROVAL_COMMAND_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS vault_approval_command_immutable_delete
BEFORE DELETE ON vault_approval_commands
BEGIN
  SELECT RAISE(ABORT,'VAULT_APPROVAL_COMMAND_IMMUTABLE');
END;

CREATE INDEX IF NOT EXISTS vault_approval_run_reviewer
ON vault_approval_runs(project_id,assigned_reviewer_subject,state);

CREATE INDEX IF NOT EXISTS vault_approval_schema_v1
ON vault_approval_runs(id);
